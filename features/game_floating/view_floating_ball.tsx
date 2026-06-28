import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SCREEN_WIDTH } from '@/shared/consts/platform';
import { useLanguage } from '@/shared/hooks/use_language';
import { FLOATING_TAB_BAR_HEIGHT } from '@/shared/styles/tab_bar';
import { hapticLight } from '@/shared/utility/xhaptic';
import type { GamePlatform } from '@/shared/types/game';

const BALL_SIZE = 48;
const BALL_MARGIN = 6;
const STACK_OFFSET = BALL_SIZE + BALL_MARGIN;
const SPRING_CONFIG = { damping: 15, stiffness: 150 };

interface Props {
    platform: GamePlatform;
    index: number;
    onPress: () => void;
    onClose: () => void;
}

/** 可拖拽悬浮球 — 所有位置/动画均在 UI 线程执行，不阻塞 JS */
export default memo(function ViewFloatingBall({ platform, index, onPress, onClose }: Props) {
    const insets = useSafeAreaInsets();
    const { t } = useLanguage();
    const [showCloseMenu, setShowCloseMenu] = useState(false);
    const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const baseBottom = FLOATING_TAB_BAR_HEIGHT + Math.max(insets.bottom, 34) + 16;
    const defaultX = SCREEN_WIDTH - BALL_SIZE - 12;

    // 所有位置值用 SharedValue（UI 线程）
    const translateX = useSharedValue(defaultX);
    const translateY = useSharedValue(baseBottom + index * STACK_OFFSET);
    const ctxX = useSharedValue(0);
    const ctxY = useSharedValue(0);
    const pulseScale = useSharedValue(1);
    const pulseOpacity = useSharedValue(0.6);

    // 脉冲动画（UI 线程 worklet，不占 JS 线程）
    useEffect(() => {
        pulseScale.value = withRepeat(withTiming(1.5, { duration: 1500, easing: Easing.out(Easing.ease) }), -1, true);
        pulseOpacity.value = withRepeat(withTiming(0, { duration: 1500, easing: Easing.out(Easing.ease) }), -1, true);
    }, [pulseScale, pulseOpacity]);

    // 堆叠位置更新（spring 动画 UI 线程）
    useEffect(() => {
        translateY.value = withSpring(baseBottom + index * STACK_OFFSET, SPRING_CONFIG);
    }, [index, baseBottom, translateY]);

    // 拖拽手势（worklet 回调，全在 UI 线程）
    const panGesture = Gesture.Pan()
        .onStart(() => {
            'worklet';
            ctxX.value = translateX.value;
            ctxY.value = translateY.value;
        })
        .onUpdate((e) => {
            'worklet';
            translateX.value = ctxX.value + e.translationX;
            translateY.value = ctxY.value - e.translationY;
        })
        .onEnd(() => {
            'worklet';
            const snapX = translateX.value < SCREEN_WIDTH / 2 ? 0 : SCREEN_WIDTH - BALL_SIZE;
            translateX.value = withSpring(snapX, SPRING_CONFIG);
        });

    // 动画样式（全 worklet，不触发 JS）
    const ballStyle = useAnimatedStyle(() => ({
        left: translateX.value,
        bottom: translateY.value,
    }));

    const pulseStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseScale.value }],
        opacity: pulseOpacity.value,
    }));

    const handlePress = useCallback(() => {
        if (showCloseMenu) { setShowCloseMenu(false); return; }
        hapticLight();
        onPress();
    }, [showCloseMenu, onPress]);

    const handleLongPress = useCallback(() => {
        hapticLight();
        setShowCloseMenu(true);
        if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
        closeTimerRef.current = setTimeout(() => setShowCloseMenu(false), 3000);
    }, []);

    const handleClose = useCallback(() => {
        setShowCloseMenu(false);
        onClose();
    }, [onClose]);

    useEffect(() => () => {
        if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    }, []);

    const iconUri = platform.icon ? encodeURI(platform.icon) : '';

    return (
        <GestureDetector gesture={panGesture}>
            <Animated.View style={[S.ballContainer, ballStyle]}>
                <Animated.View style={[S.pulse, pulseStyle]} />

                <Pressable onPress={handlePress} onLongPress={handleLongPress} delayLongPress={400}>
                    <View style={S.ball}>
                        {iconUri ? (
                            <Image source={{ uri: iconUri }} style={S.icon} />
                        ) : (
                            <Text style={S.fallbackIcon}>🎮</Text>
                        )}
                    </View>
                </Pressable>

                {showCloseMenu && (
                    <View style={S.closeMenu}>
                        <Pressable onPress={handleClose} style={S.closeBtn}>
                            <Text style={S.closeBtnText}>✕ {t.gameHub.closeGame}</Text>
                        </Pressable>
                    </View>
                )}
            </Animated.View>
        </GestureDetector>
    );
});

const S = StyleSheet.create({
    ballContainer: { position: 'absolute', width: BALL_SIZE, height: BALL_SIZE, zIndex: 998 },
    pulse: {
        position: 'absolute', width: BALL_SIZE, height: BALL_SIZE, borderRadius: BALL_SIZE / 2,
        borderWidth: 2, borderColor: '#8B5CF6',
    },
    ball: {
        width: BALL_SIZE, height: BALL_SIZE, borderRadius: BALL_SIZE / 2, overflow: 'hidden',
        borderWidth: 2, borderColor: 'rgba(139,92,246,0.6)', backgroundColor: '#1a1a2e',
        alignItems: 'center', justifyContent: 'center',
    },
    icon: { width: BALL_SIZE - 4, height: BALL_SIZE - 4, borderRadius: (BALL_SIZE - 4) / 2 },
    fallbackIcon: { fontSize: 20 },
    closeMenu: {
        position: 'absolute', bottom: BALL_SIZE + 8, right: 0,
        backgroundColor: 'rgba(30,20,50,0.95)', borderRadius: 12,
        paddingVertical: 4, paddingHorizontal: 4,
        borderWidth: 1, borderColor: 'rgba(139,92,246,0.3)', minWidth: 110,
    },
    closeBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
    closeBtnText: { color: '#ff5050', fontSize: 13, fontWeight: '600' },
});
