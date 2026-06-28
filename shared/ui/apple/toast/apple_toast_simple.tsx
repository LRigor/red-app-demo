import React, { useCallback, useEffect, useRef } from 'react'; // React 核心 + Hooks
import { StyleSheet, View, Text } from 'react-native'; // RN 基础组件
import { LinearGradient } from 'expo-linear-gradient'; // 渐变背景（三端通用）
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSpring,
    withDelay,
    Easing,
} from 'react-native-reanimated'; // Reanimated：UI 线程高性能动画
import { useWindowDimensions } from 'react-native'; // 屏幕尺寸

import { PROGRESS_BAR, PROGRESS_TRACK, SIMPLE_H, TOAST_ICON_CIRCLE, simpleToastStyle } from '@/shared/ui/apple/styles'; // Toast 样式

import { ICON_MAP, TOAST_COLORS } from '@/shared/ui/apple/toast/toast_config'; // Toast 颜色 & 图标

import type { SimpleToastItem } from '@/shared/ui/apple/types';

export default function SimpleToastView({ item, offsetY, onDismiss, onHeight }: { item: SimpleToastItem; offsetY: number; onDismiss: (id: string) => void; onHeight: (id: string, h: number) => void }) {
    const { width: screenW } = useWindowDimensions(); // 屏幕宽度，计算 toast 宽度
    const toastW = Math.min(screenW - 32, 380);
    const colorSet = TOAST_COLORS[item.type];

    const exitTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const dismissTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const enterY = useSharedValue(-SIMPLE_H - 20);  // 入场位移（从顶部滑入）
    const opacity = useSharedValue(0);                // 透明度
    const scale = useSharedValue(0.85);               // 缩放（弹出效果）
    const progress = useSharedValue(0);               // 进度条（0→1）
    const iconScale = useSharedValue(0);              // 图标弹出动画
    const stackY = useSharedValue(offsetY);           // 堆叠偏移（其他 toast 出入时弹簧过渡）

    useEffect(() => { onHeight(item.id, SIMPLE_H); }, []);

    useEffect(() => {
        stackY.value = withSpring(offsetY, { damping: 16, stiffness: 140 });
    }, [offsetY]);

    const dismiss = useCallback(() => { onDismiss(item.id); }, [item.id, onDismiss]);

    useEffect(() => {
        enterY.value = withSpring(0, { damping: 14, stiffness: 160 });
        opacity.value = withTiming(1, { duration: 200 });
        scale.value = withSpring(1, { damping: 12, stiffness: 200 });
        iconScale.value = withDelay(150, withSpring(1, { damping: 10, stiffness: 180 }));

        progress.value = 0;
        progress.value = withTiming(1, { duration: item.duration, easing: Easing.linear });

        const exitLeadTime = Math.min(300, item.duration * 0.3);
        exitTimer.current = setTimeout(() => {
            enterY.value = withTiming(-SIMPLE_H - 20, { duration: exitLeadTime, easing: Easing.in(Easing.cubic) });
            opacity.value = withTiming(0, { duration: Math.min(250, exitLeadTime) });
            scale.value = withTiming(0.85, { duration: exitLeadTime });
        }, item.duration - exitLeadTime);

        dismissTimer.current = setTimeout(dismiss, item.duration);

        return () => {
            clearTimeout(exitTimer.current);
            clearTimeout(dismissTimer.current);
        };
    }, []);

    const slotStyle = useAnimatedStyle(() => ({ transform: [{ translateY: stackY.value }] }));
    const containerStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: enterY.value }, { scale: scale.value }],
        opacity: opacity.value,
    }));
    const progressStyle = useAnimatedStyle(() => ({
        width: `${Math.max(0, (1 - progress.value) * 100)}%` as any,
    }));
    const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: iconScale.value }] }));

    return (
        <Animated.View className="absolute top-0 left-0 right-0 items-center overflow-visible" style={slotStyle} pointerEvents="none">
            <Animated.View style={[simpleToastStyle(toastW), containerStyle]}>
                {/* expo-linear-gradient 在 iOS 上 className 布局偶发不稳定，核心布局用显式 style */}
                <LinearGradient
                    colors={[colorSet.start, colorSet.end]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={S.gradient}
                >
                    <Animated.View style={[TOAST_ICON_CIRCLE, iconStyle]}>
                        <Text className="text-white text-base font-bold">{ICON_MAP[item.type]}</Text>
                    </Animated.View>
                    <Text style={S.message} numberOfLines={1}>{item.message}</Text>
                </LinearGradient>
                <View style={PROGRESS_TRACK}>
                    <Animated.View style={[PROGRESS_BAR, progressStyle]} />
                </View>
            </Animated.View>
        </Animated.View>
    );
}

const S = StyleSheet.create({
    gradient: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        gap: 10,
    },
    message: {
        flex: 1,
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '600',
    },
});
