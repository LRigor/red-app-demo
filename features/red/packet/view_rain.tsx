/**
 * 礼包雨：抢礼包成功时全屏 emoji 飘落动画。
 *
 * 性能优化（尤其 Android）：
 * - 每个 drop 用独立 SharedValue 驱动各属性，全程 UI 线程执行，无逐帧 worklet 计算
 * - 摇摆用 withRepeat + withSequence 替代 Math.sin，避免每帧三角函数开销
 * - drop 动画完成 → 标记待移除，按帧批量 flush 避免逐个 filter 抖动
 */
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
    cancelAnimation,
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';

import { IS_ANDROID, SCREEN_HEIGHT, SCREEN_WIDTH } from '@/shared/consts/platform';

import type { RainDrop } from './types';

const MAX_DROPS = IS_ANDROID ? 6 : 12;
const SPAWN_INTERVAL = IS_ANDROID ? 400 : 200;

let nextKey = 0;

function makeDrop(): RainDrop {
    return {
        key: ++nextKey,
        emoji: RAIN_EMOJIS[Math.floor(Math.random() * RAIN_EMOJIS.length)],
        x: Math.random() * (SCREEN_WIDTH - 30),
        size: 18 + Math.random() * 24,
        duration: 3000 + Math.random() * 2000,
        rotate: -180 + Math.random() * 360,
        swing: 10 + Math.random() * 30,
    };
}

/**
 * 单个飘落 drop：所有动画拆成独立 SharedValue → 纯 UI 线程驱动，无逐帧 worklet 计算。
 * onDone 通过 ref 传入避免内联回调破坏 memo。
 */
const FallingDrop = memo(function FallingDrop({ drop, onDone }: { drop: RainDrop; onDone: (key: number) => void }) {
    const totalDist = SCREEN_HEIGHT + 60;
    const fadeInDur = Math.min(200, drop.duration * 0.05);
    const fadeOutStart = drop.duration * 0.75;
    const swingCycleDur = 600 + Math.random() * 400;

    const translateY = useSharedValue(0);
    const translateX = useSharedValue(0);
    const rotate = useSharedValue(0);
    const scale = useSharedValue(1);
    const opacity = useSharedValue(0);

    useEffect(() => {
        const easeOut = Easing.bezier(0.25, 0.1, 0.25, 1);

        translateY.value = withTiming(totalDist, { duration: drop.duration, easing: easeOut });
        translateX.value = withRepeat(
            withSequence(
                withTiming(drop.swing, { duration: swingCycleDur, easing: Easing.inOut(Easing.sin) }),
                withTiming(-drop.swing, { duration: swingCycleDur, easing: Easing.inOut(Easing.sin) }),
            ),
            -1, true,
        );
        rotate.value = withTiming(drop.rotate, { duration: drop.duration, easing: Easing.linear });
        scale.value = withTiming(0.8, { duration: drop.duration, easing: easeOut });
        opacity.value = withSequence(
            withTiming(0.85, { duration: fadeInDur }),
            withDelay(fadeOutStart - fadeInDur, withTiming(0, { duration: drop.duration - fadeOutStart })),
        );

        const timer = setTimeout(() => onDone(drop.key), drop.duration + 50);
        return () => {
            clearTimeout(timer);
            cancelAnimation(translateX);
        };
    }, []);

    const animStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: translateY.value },
            { translateX: translateX.value },
            { rotate: `${rotate.value}deg` },
            { scale: scale.value },
        ],
        opacity: opacity.value,
    }));

    return (
        <Animated.View style={[styles.drop, { left: drop.x }, animStyle]}>
            <Text style={{ fontSize: drop.size }}>{drop.emoji}</Text>
        </Animated.View>
    );
});

export default memo(function RedPacketRain({ visible }: { visible: boolean }) {
    const [drops, setDrops] = useState<RainDrop[]>([]);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // 批量移除：收集完成的 key，下一帧统一 flush，避免每个 drop 结束都触发一次 setState
    const pendingRemoveRef = useRef<Set<number>>(new Set());
    const flushTimerRef = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);

    const scheduleDrop = useCallback((key: number) => {
        pendingRemoveRef.current.add(key);
        if (flushTimerRef.current) return;
        flushTimerRef.current = requestAnimationFrame(() => {
            flushTimerRef.current = null;
            const toRemove = pendingRemoveRef.current;
            if (toRemove.size === 0) return;
            pendingRemoveRef.current = new Set();
            setDrops((prev) => prev.filter((d) => !toRemove.has(d.key)));
        });
    }, []);

    // 已生成的 drop 计数，达到 MAX_DROPS 后停止生成，让已有 drop 自然飘完
    const spawnedRef = useRef(0);

    useEffect(() => {
        if (!visible) {
            setDrops([]);
            spawnedRef.current = 0;
            if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
            return;
        }
        spawnedRef.current = 0;
        intervalRef.current = setInterval(() => {
            if (spawnedRef.current >= MAX_DROPS) {
                if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
                return;
            }
            spawnedRef.current++;
            setDrops((prev) => [...prev, makeDrop()]);
        }, SPAWN_INTERVAL);

        return () => {
            if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
            if (flushTimerRef.current) { cancelAnimationFrame(flushTimerRef.current); flushTimerRef.current = null; }
        };
    }, [visible]);

    if (!visible && drops.length === 0) return null;

    return (
        <View style={styles.container} pointerEvents="none">
            {drops.map((drop) => (
                <FallingDrop key={drop.key} drop={drop} onDone={scheduleDrop} />
            ))}
        </View>
    );
});

const RAIN_EMOJIS = ['🧧', '💰', '🎉', '✨', '🪙', '🧧', '💰', '🧧', '🎊', '💎', '🧧', '💰'];

const styles = StyleSheet.create({
    container: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999 },
    drop: { position: 'absolute', top: -30 },
});
