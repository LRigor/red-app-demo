import React, { useCallback, useEffect, useRef } from 'react'; // React 核心 + Hooks
import { Pressable, View, Text, type LayoutChangeEvent } from 'react-native'; // RN 基础组件
import { LinearGradient } from 'expo-linear-gradient'; // 渐变背景（三端通用）
import { useWindowDimensions } from 'react-native'; // 屏幕尺寸
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSpring,
    withDelay,
    Easing,
} from 'react-native-reanimated'; // Reanimated：UI 线程高性能动画

import { NOTICE_CLOSE_BTN, NOTICE_MIN_H, PROGRESS_BAR, PROGRESS_TRACK, TOAST_ICON_CIRCLE, noticeToastStyle } from '@/shared/ui/apple/styles'; // Toast 样式

import { ICON_MAP, TOAST_COLORS } from '@/shared/ui/apple/toast/toast_config'; // Toast 颜色 & 图标

import type { NoticeToastItem } from '@/shared/ui/apple/types';

export default function NoticeToastView({ item, offsetY, onDismiss, onHeight }: { item: NoticeToastItem; offsetY: number; onDismiss: (id: string) => void; onHeight: (id: string, h: number) => void }) {
    const { width: screenW } = useWindowDimensions(); // 屏幕宽度
    const toastW = Math.min(screenW - 32, 380);
    const colorSet = TOAST_COLORS[item.type];
    const hasBody = !!item.body;

    const exitTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const dismissTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const enterY = useSharedValue(-NOTICE_MIN_H - 20);
    const opacity = useSharedValue(0);
    const scale = useSharedValue(0.85);
    const progress = useSharedValue(0);
    const iconScale = useSharedValue(0);
    const stackY = useSharedValue(offsetY);

    const onLayout = (e: LayoutChangeEvent) => {
        const h = e?.nativeEvent?.layout?.height;
        if (h != null) onHeight(item.id, h);
    };

    useEffect(() => {
        stackY.value = withSpring(offsetY, { damping: 16, stiffness: 140 });
    }, [offsetY]);

    const manualDismissTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(manualDismissTimer.current), []);

    const handleDismiss = useCallback(() => {
        enterY.value = withTiming(-NOTICE_MIN_H - 20, { duration: 300, easing: Easing.in(Easing.cubic) });
        opacity.value = withTiming(0, { duration: 250 });
        scale.value = withTiming(0.85, { duration: 300 });
        manualDismissTimer.current = setTimeout(() => onDismiss(item.id), 300);
    }, [item.id, onDismiss]);

    const handleClose = useCallback(() => {
        item.onClose?.();
        handleDismiss();
    }, [item.onClose, handleDismiss]);

    const handlePress = useCallback(() => {
        item.onPress?.();
        handleDismiss();
    }, [item.onPress, handleDismiss]);

    useEffect(() => {
        enterY.value = withSpring(0, { damping: 14, stiffness: 160 });
        opacity.value = withTiming(1, { duration: 200 });
        scale.value = withSpring(1, { damping: 12, stiffness: 200 });
        iconScale.value = withDelay(150, withSpring(1, { damping: 10, stiffness: 180 }));

        if (item.duration > 0) {
            progress.value = 0;
            progress.value = withTiming(1, { duration: item.duration, easing: Easing.linear });

            const exitLeadTime = Math.min(300, item.duration * 0.3);
            exitTimer.current = setTimeout(() => {
                enterY.value = withTiming(-NOTICE_MIN_H - 20, { duration: exitLeadTime, easing: Easing.in(Easing.cubic) });
                opacity.value = withTiming(0, { duration: Math.min(250, exitLeadTime) });
                scale.value = withTiming(0.85, { duration: exitLeadTime });
            }, item.duration - exitLeadTime);

            dismissTimer.current = setTimeout(() => onDismiss(item.id), item.duration);
        }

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

    const content = (
        <LinearGradient colors={[colorSet.start, colorSet.end]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="flex-1 flex-row items-center px-3.5 py-3 gap-2.5">
            <Animated.View style={[TOAST_ICON_CIRCLE, iconStyle]}>
                <Text className="text-white text-base font-bold">{ICON_MAP[item.type]}</Text>
            </Animated.View>

            <View className="flex-1 gap-0.5">
                <Text className="text-white text-[15px] font-bold" numberOfLines={1}>{item.title}</Text>
                {hasBody && <Text className="text-white/80 text-[13px] font-medium leading-[18px]" numberOfLines={2}>{item.body}</Text>}
            </View>

            {item.closable && (
                <Pressable onPress={handleClose} hitSlop={8} style={NOTICE_CLOSE_BTN}>
                    <Text className="text-white text-xs font-bold">✕</Text>
                </Pressable>
            )}
        </LinearGradient>
    );

    return (
        <Animated.View className="absolute top-0 left-0 right-0 items-center overflow-visible" style={slotStyle} pointerEvents="box-none">
            <Animated.View onLayout={onLayout} style={[noticeToastStyle(toastW), containerStyle]}>
                {item.onPress ? (
                    <Pressable onPress={handlePress} className="flex-1">{content}</Pressable>
                ) : (
                    content
                )}
                {item.duration > 0 && (
                    <View style={PROGRESS_TRACK}>
                        <Animated.View style={[PROGRESS_BAR, progressStyle]} />
                    </View>
                )}
            </Animated.View>
        </Animated.View>
    );
}
