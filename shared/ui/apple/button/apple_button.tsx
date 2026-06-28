import { LinearGradient } from 'expo-linear-gradient'; // 线性渐变（iOS/Android/Web 三端通用）
import React, { useEffect, useMemo, useState } from 'react'; // React 核心
import { Platform, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native'; // RN 基础组件
import Animated, {
    Easing,
    cancelAnimation,
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated'; // Reanimated：UI 线程高性能动画

import { useTheme } from '@/shared/hooks/use_theme'; // 主题：isDark 判断深浅模式
import {
    GRADIENT_HALF,
    buttonGlowStyle,
    buttonGradientWidth,
    buttonInnerStyle,
    buttonPressableStyle,
} from '@/shared/ui/apple/styles'; // AppleButton 样式常量与函数
import { hapticLight } from '@/shared/utility/xhaptic'; // 触觉反馈：轻触振动

import { IS_WEB } from '@/shared/consts/platform';
import type { AppleButtonProps } from '@/shared/ui/apple/types';

// ─── 默认值（修改这里即可全局调整） ─────────────────
const DEFAULT_DURATION    = 2000;    // 彩虹流动周期（ms）
const DEFAULT_BORDER_W    = 2;       // 边框宽度（px）
const DEFAULT_HEIGHT      = 44;      // 按钮高度（px）
const DEFAULT_RADIUS      = 8;       // 圆角半径（px）

// Magic UI 原版色序: color-1, color-5, color-3, color-4, color-2
const RAINBOW_COLORS: [string, string, ...string[]] = [
    '#FF4242', '#A0FF42', '#42A0FF', '#42D0FF', '#A042FF',
];

// ─── 主题色映射（与 CSS dark: 变体一致） ─────────────

const THEME = {
    rainbow: { light: { bg: '#121213', fg: '#ffffff' }, dark: { bg: '#ffffff', fg: '#121213' } },
    outline: { light: { bg: '#ffffff', fg: '#121213' }, dark: { bg: '#0a0a0a', fg: '#ffffff' } },
} as const;

const MASK = {
    rainbow: {
        light: ['#121213', '#121213', 'rgba(18,18,19,0.6)', 'rgba(18,18,19,0)'] as [string, string, ...string[]],
        dark: ['#ffffff', '#ffffff', 'rgba(255,255,255,0.6)', 'rgba(0,0,0,0)'] as [string, string, ...string[]],
    },
    outline: {
        light: ['#ffffff', '#ffffff', 'rgba(255,255,255,0.6)', 'rgba(255,255,255,0)'] as [string, string, ...string[]],
        dark: ['#0a0a0a', '#0a0a0a', 'rgba(255,255,255,0.6)', 'rgba(0,0,0,0)'] as [string, string, ...string[]],
    },
} as const;

// ─── 渐变方向常量 ────────────────────────────────────

const MASK_LOCS = [0, 0.5, 0.8, 1] as readonly [number, number, ...number[]];
const H0 = { x: 0, y: 0.5 }; // 水平渐变起点
const H1 = { x: 1, y: 0.5 }; // 水平渐变终点
const V0 = { x: 0.5, y: 0 }; // 垂直渐变起点
const V1 = { x: 0.5, y: 1 }; // 垂直渐变终点

// ─── 组件 ────────────────────────────────────────────

export default function AppleButton({
    label,
    onPress,
    variant = 'rainbow',
    colors = RAINBOW_COLORS,
    duration = DEFAULT_DURATION,
    borderWidth = DEFAULT_BORDER_W,
    height = DEFAULT_HEIGHT,
    radius = DEFAULT_RADIUS,
    style,
    textStyle,
    disabled,
}: AppleButtonProps) {
    const { isDark } = useTheme(); // isDark = true 表示深色模式
    const [btnWidth, setBtnWidth] = useState(0); // 按钮实际宽度（layout 后获取，驱动渐变动画宽度）
    const offset = useSharedValue(0); // 彩虹渐变水平位移

    const themeKey = isDark ? 'dark' : 'light';
    const variantKey = variant === 'rainbow' ? 'rainbow' : 'outline';
    const { bg: innerBg, fg: textColor } = THEME[variantKey][themeKey];
    const maskColors = MASK[variantKey][themeKey];

    const onLayout = (e: LayoutChangeEvent) => {
        const w = e?.nativeEvent?.layout?.width;
        if (w != null) setBtnWidth(w);
    };

    const handlePress = () => {
        if (disabled) return;
        hapticLight();
        onPress?.();
    };

    const skipAnim = false;

    useEffect(() => {
        if (btnWidth === 0 || skipAnim) return;
        offset.value = 0;
        offset.value = withRepeat(
            withTiming(-btnWidth, { duration, easing: Easing.linear }),
            -1,
            false,
        );
        return () => cancelAnimation(offset);
    }, [btnWidth, duration, skipAnim]);

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: offset.value }],
    }));

    // 光晕色循环：从色组中等间距取 5 个节点
    const glowColors = useMemo(() => {
        const len = colors.length;
        return [
            colors[0],
            colors[Math.floor(len * 0.25)] ?? colors[1],
            colors[Math.floor(len * 0.5)] ?? colors[2],
            colors[Math.floor(len * 0.75)] ?? colors[3],
            colors[0],
        ];
    }, [colors]);

    const glowAnim = useSharedValue(0);
    useEffect(() => {
        if (skipAnim) return;
        glowAnim.value = 0;
        glowAnim.value = withRepeat(
            withTiming(1, { duration: duration * 2, easing: Easing.linear }),
            -1,
            false,
        );
        return () => cancelAnimation(glowAnim);
    }, [duration, skipAnim]);

    const glowStyle = useAnimatedStyle(() => {
        if (IS_WEB) return {};
        const c = interpolateColor(
            glowAnim.value,
            [0, 0.25, 0.5, 0.75, 1],
            glowColors,
        );
        return { shadowColor: c };
    });

    // 首尾闭合渐变条：确保最后一色 → 第一色无缝衔接
    const loopColors = useMemo(() => {
        if (colors[colors.length - 1] === colors[0]) return colors;
        return [...colors, colors[0]] as [string, string, ...string[]];
    }, [colors]);

    const gradientStrip = useMemo(
        () => (
            <View className="w-full h-full flex-row">
                <LinearGradient colors={loopColors} start={H0} end={H1} style={GRADIENT_HALF} />
                <LinearGradient colors={loopColors} start={H0} end={H1} style={GRADIENT_HALF} />
            </View>
        ),
        [loopColors],
    );

    const innerRadius = Math.max(radius - borderWidth, 0);

    return (
        <View onLayout={onLayout} className="relative" style={style}>
            <Animated.View style={[!disabled && !skipAnim && glowStyle, buttonGlowStyle(radius, disabled)]}>
                <Pressable onPress={handlePress} disabled={disabled} className="overflow-hidden" style={buttonPressableStyle(height, radius, disabled)}>
                    {/* Layer 3: 彩虹水平渐变（disabled/Android 时隐藏） */}
                    {btnWidth > 0 && !disabled && !skipAnim && (
                        <Animated.View className="absolute top-0 left-0 h-full" style={[buttonGradientWidth(btnWidth), animStyle]} pointerEvents="none">
                            {gradientStrip}
                        </Animated.View>
                    )}

                    {/* Layer 2: 垂直遮罩（从实色过渡到透明，露出底部彩虹） */}
                    <LinearGradient colors={maskColors} locations={MASK_LOCS} start={V0} end={V1} style={StyleSheet.absoluteFill} pointerEvents="none" />

                    {/* Layer 1: 内容区 + 文字 */}
                    <View className="absolute justify-center items-center" style={buttonInnerStyle(borderWidth, innerRadius, innerBg)}>
                        <Text className="text-base font-bold" style={[{ color: textColor }, textStyle]}>{label}</Text>
                    </View>
                </Pressable>
            </Animated.View>
        </View>
    );
}
