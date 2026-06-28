/**
 * 频道房间骨架屏 — 模拟礼包卡片布局，进入房间时立即展示。
 * 数据就绪后渐隐消失，卡片无缝接替。
 */
import { LinearGradient } from 'expo-linear-gradient';
import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    Easing,
    type SharedValue,
    cancelAnimation,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/shared/hooks/use_theme';

const SWEEP_MS = 1200;
const PAUSE_MS = 220;
const CARD_COUNT = 3;
const CARD_RADIUS = 20;

function ShimmerBlock({
    width,
    height,
    radius,
    baseColor,
    bandColor,
    progress,
    style,
}: {
    width: number | `${number}%`;
    height: number;
    radius: number;
    baseColor: string;
    bandColor: string;
    progress: SharedValue<number>;
    style?: Record<string, unknown>;
}) {
    const bandStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: interpolate(progress.value, [0, 1], [-140, 340]) },
            { skewX: '-18deg' },
        ],
    }));

    return (
        <View
            style={[{
                width,
                height,
                borderRadius: radius,
                backgroundColor: baseColor,
                overflow: 'hidden',
            }, style]}
        >
            <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFillObject, bandStyle]}>
                <LinearGradient
                    colors={['rgba(255,255,255,0)', bandColor, 'rgba(255,255,255,0)']}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={{ width: 100, height: '100%' }}
                />
            </Animated.View>
        </View>
    );
}

/** 单张礼包卡片骨架 */
function CardSkeleton({
    baseColor,
    bandColor,
    progress,
    alignRight,
}: {
    baseColor: string;
    bandColor: string;
    progress: SharedValue<number>;
    alignRight: boolean;
}) {
    return (
        <View className={`my-1 ${alignRight ? 'w-[80%] mr-2.5 ml-auto' : 'w-[80%] ml-2.5'}`}>
            <View
                style={{
                    borderRadius: CARD_RADIUS,
                    backgroundColor: baseColor,
                    overflow: 'hidden',
                    padding: 14,
                }}
            >
                {/* 顶部：图标 + 标题 */}
                <View className="flex-row items-center mb-3">
                    <ShimmerBlock width={36} height={36} radius={18} baseColor={baseColor} bandColor={bandColor} progress={progress} style={{ opacity: 0.7 }} />
                    <View className="ml-2.5 flex-1">
                        <ShimmerBlock width="60%" height={14} radius={7} baseColor={baseColor} bandColor={bandColor} progress={progress} style={{ opacity: 0.7 }} />
                        <ShimmerBlock width="40%" height={10} radius={5} baseColor={baseColor} bandColor={bandColor} progress={progress} style={{ marginTop: 6, opacity: 0.5 }} />
                    </View>
                </View>

                {/* 中间：描述 */}
                <ShimmerBlock width="75%" height={12} radius={6} baseColor={baseColor} bandColor={bandColor} progress={progress} style={{ opacity: 0.5, marginBottom: 8 }} />
                <ShimmerBlock width="50%" height={12} radius={6} baseColor={baseColor} bandColor={bandColor} progress={progress} style={{ opacity: 0.4, marginBottom: 12 }} />

                {/* 底部：计数 + 时间 */}
                <View className="flex-row items-center justify-between">
                    <ShimmerBlock width={80} height={10} radius={5} baseColor={baseColor} bandColor={bandColor} progress={progress} style={{ opacity: 0.4 }} />
                    <ShimmerBlock width={48} height={10} radius={5} baseColor={baseColor} bandColor={bandColor} progress={progress} style={{ opacity: 0.3 }} />
                </View>
            </View>

            {/* 按钮骨架 */}
            <View className="flex-row gap-1.5 mt-1">
                <ShimmerBlock width="50%" height={42} radius={24} baseColor={baseColor} bandColor={bandColor} progress={progress} style={{ opacity: 0.6 }} />
                <ShimmerBlock width="50%" height={42} radius={24} baseColor={baseColor} bandColor={bandColor} progress={progress} style={{ opacity: 0.4 }} />
            </View>
        </View>
    );
}

interface Props {
    paddingTop: number;
    paddingBottom: number;
}

export default memo(function RoomSkeleton({ paddingTop, paddingBottom }: Props) {
    const { isDark } = useTheme();
    const progress = useSharedValue(0);

    useEffect(() => {
        progress.value = withRepeat(
            withSequence(
                withTiming(1, { duration: SWEEP_MS, easing: Easing.linear }),
                withTiming(0, { duration: PAUSE_MS, easing: Easing.linear }),
            ),
            -1,
            false,
        );
        return () => cancelAnimation(progress);
    }, [progress]);

    const baseColor = isDark ? '#1e2330' : '#e8edf3';
    const bandColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.65)';

    return (
        <View
            className="absolute inset-0"
            style={{ paddingTop, paddingBottom, justifyContent: 'flex-end' }}
            pointerEvents="none"
        >
            {Array.from({ length: CARD_COUNT }, (_, i) => (
                <CardSkeleton
                    key={i}
                    baseColor={baseColor}
                    bandColor={bandColor}
                    progress={progress}
                    alignRight={i % 3 === 1}
                />
            ))}
        </View>
    );
});
