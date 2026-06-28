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

const ROW_COUNT = 6;
const SWEEP_MS = 1200;
const PAUSE_MS = 220;

function ShimmerBlock({
    width,
    height,
    radius,
    baseColor,
    bandColor,
    progress,
}: {
    width: number | `${number}%`;
    height: number;
    radius: number;
    baseColor: string;
    bandColor: string;
    progress: SharedValue<number>;
}) {
    const bandStyle = useAnimatedStyle(() => ({
        transform: [
            {
                translateX: interpolate(progress.value, [0, 1], [-140, 220]),
            },
            { skewX: '-18deg' },
        ],
    }));

    return (
        <View
            style={{
                width,
                height,
                borderRadius: radius,
                backgroundColor: baseColor,
                overflow: 'hidden',
            }}
        >
            <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFillObject, bandStyle]}>
                <LinearGradient
                    colors={['rgba(255,255,255,0)', bandColor, 'rgba(255,255,255,0)']}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={{ width: 88, height: '100%' }}
                />
            </Animated.View>
        </View>
    );
}

/** 频道列表骨架屏 — 匹配类 Telegram 聊天行布局（头像 + 名称/时间 + 消息预览/在线） */
export default memo(function ChannelListSkeleton() {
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

    const baseColor = isDark ? '#232834' : '#e8edf3';
    const bandColor = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.72)';

    return (
        <View className="px-4 pt-2">
            {Array.from({ length: ROW_COUNT }, (_, i) => (
                <View key={i} className="flex-row items-center py-3">
                    <ShimmerBlock width={48} height={48} radius={999} baseColor={baseColor} bandColor={bandColor} progress={progress} />
                    <View className="ml-3 flex-1">
                        <View className="flex-row items-center justify-between">
                            <ShimmerBlock width={112} height={20} radius={6} baseColor={baseColor} bandColor={bandColor} progress={progress} />
                            <ShimmerBlock width={40} height={12} radius={6} baseColor={baseColor} bandColor={bandColor} progress={progress} />
                        </View>
                        <View className="mt-2 flex-row items-center justify-between">
                            <ShimmerBlock width={192} height={12} radius={6} baseColor={baseColor} bandColor={bandColor} progress={progress} />
                            <ShimmerBlock width={56} height={12} radius={6} baseColor={baseColor} bandColor={bandColor} progress={progress} />
                        </View>
                    </View>
                </View>
            ))}
        </View>
    );
});
