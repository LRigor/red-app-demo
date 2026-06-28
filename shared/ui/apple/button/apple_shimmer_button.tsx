import { LinearGradient } from 'expo-linear-gradient'; // 线性渐变（iOS/Android/Web 三端通用）
import React, { useEffect } from 'react'; // React 核心
import { Platform, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native'; // RN 基础组件
import Animated, {
    Easing,
    cancelAnimation,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated'; // Reanimated：UI 线程高性能动画
import { useImmer } from 'use-immer'; // Immer 式 setState，简化不可变更新

import { useTheme } from '@/shared/hooks/use_theme'; // 主题：isDark 判断深浅模式
import {
    SHIMMER_SPOT_BASE,
    shimmerBackdropStyle,
    shimmerHighlightRadius,
    shimmerPressableStyle,
    shimmerSpotGradientRadius,
    shimmerSpotSize,
} from '@/shared/ui/apple/styles'; // ShimmerButton 样式常量与函数
import { hapticLight } from '@/shared/utility/xhaptic'; // 触觉反馈：轻触振动

import type { AppleShimmerButtonProps, ShimmerVariant } from '@/shared/ui/apple/types';

// ─── 默认值（修改这里即可全局调整） ─────────────────
const DEFAULT_DURATION = 10000;  // 扫光周期（ms）
const DEFAULT_SHIMMER_SPREAD = 0.35;   // 扫光宽度占比
const DEFAULT_BORDER_GAP = 1.5;    // 边框间隙（px）
const DEFAULT_HEIGHT = 48;     // 按钮高度（px）
const DEFAULT_RADIUS = 100;    // 圆角半径（px，100 = 胶囊）

const VARIANT_DEFAULTS: Record<ShimmerVariant, { shimmerColor: string; background: string; textColor: string; borderColor: string; highlightColor: string }> = {
    dark: { shimmerColor: '#ffffff', background: 'rgba(0,0,0,1)', textColor: '#ffffff', borderColor: 'rgba(255,255,255,0.1)', highlightColor: 'rgba(255,255,255,0.06)' },
    light: { shimmerColor: '#000000', background: '#ffffff', textColor: '#000000', borderColor: 'rgba(0,0,0,0.08)', highlightColor: 'rgba(0,0,0,0.03)' },
};

// ─── 光斑尺寸与弯道补偿 ─────────────────────────────
const SPOT_W = 66;              // 沿边框方向（拉长 = 更柔和的拖尾）
const SPOT_H = 66;              // 垂直边框方向（收窄 = 转角不溢出）
const CURVE_SPEED_BOOST = 1.8;  // 弧线段加速倍率（补偿转角处水平位移减少的视觉减速）

// ─── 组件 ────────────────────────────────────────────

export default function AppleShimmerButton({
    label,
    onPress,
    variant: variantProp,
    shimmerColor: shimmerColorProp,
    background: backgroundProp,
    backgroundColors,
    textColor: textColorProp,
    duration = DEFAULT_DURATION,
    shimmerSpread = DEFAULT_SHIMMER_SPREAD,
    borderGap = DEFAULT_BORDER_GAP,
    height = DEFAULT_HEIGHT,
    radius = DEFAULT_RADIUS,
    style,
    textStyle,
    disabled,
}: AppleShimmerButtonProps) {
    const { isDark } = useTheme(); // isDark = true 表示深色模式
    const variant = variantProp ?? (isDark ? 'dark' : 'light');
    const vd = VARIANT_DEFAULTS[variant]; // 当前变体的默认颜色组
    const shimmerColor = shimmerColorProp ?? vd.shimmerColor;
    const background = backgroundProp ?? vd.background;
    const textColor = textColorProp ?? vd.textColor;
    const [btnWidth, setBtnWidth] = useImmer(0); // 按钮实际宽度（layout 后获取）
    const slide = useSharedValue(0); // 光斑沿边框的行进进度（0→1 循环）

    const onLayout = (e: LayoutChangeEvent) => {
        const w = e?.nativeEvent?.layout?.width;
        if (w != null) setBtnWidth(w);
    };

    const handlePress = () => {
        if (disabled) return;
        hapticLight();
        onPress?.();
    };

    const skipShimmer = false;

    useEffect(() => {
        if (skipShimmer) return;
        slide.value = 0;
        slide.value = withRepeat(
            withTiming(1, { duration, easing: Easing.linear }),
            -1,
            false,
        );
        return () => cancelAnimation(slide);
    }, [duration, skipShimmer]);

    // 光斑位置计算：将 0→1 进度映射到按钮边框周长上的 (x, y, rotation)
    const shimmerAnimStyle = useAnimatedStyle(() => {
        'worklet';
        if (btnWidth === 0) return { opacity: 0 };

        const w = btnWidth;
        const h = height;
        const r = Math.min(radius, w / 2, h / 2);
        const PI = Math.PI;
        const arcQ = (PI * r) / 2;
        const sH = w - 2 * r;
        const sV = h - 2 * r;

        // 8 段路径：直线与弧线交替（奇数索引 = 弧线）
        const lens = [sH, arcQ, sV, arcQ, sH, arcQ, sV, arcQ];

        // 弧线段分配更少的时间 → 光斑过弯加速，补偿视觉减速
        const B = CURVE_SPEED_BOOST;
        let totalTime = 0;
        for (let i = 0; i < 8; i++) {
            totalTime += (i & 1) === 1 ? lens[i] / B : lens[i];
        }

        const elapsed = slide.value * totalTime;

        let cum = 0;
        let seg = 0;
        let t = 0;
        for (let i = 0; i < 8; i++) {
            const segTime = (i & 1) === 1 ? lens[i] / B : lens[i];
            if (elapsed <= cum + segTime || i === 7) {
                seg = i;
                t = segTime > 0 ? (elapsed - cum) / segTime : 0;
                break;
            }
            cum += segTime;
        }

        let x = 0;
        let y = 0;
        let rot = 0;

        switch (seg) {
            case 0: x = r + t * sH; y = 0; rot = 0; break;
            case 1: {
                const a = -PI / 2 + t * (PI / 2);
                x = (w - r) + r * Math.cos(a);
                y = r + r * Math.sin(a);
                rot = t * 90;
                break;
            }
            case 2: x = w; y = r + t * sV; rot = 90; break;
            case 3: {
                const a = t * (PI / 2);
                x = (w - r) + r * Math.cos(a);
                y = (h - r) + r * Math.sin(a);
                rot = 90 + t * 90;
                break;
            }
            case 4: x = (w - r) - t * sH; y = h; rot = 180; break;
            case 5: {
                const a = PI / 2 + t * (PI / 2);
                x = r + r * Math.cos(a);
                y = (h - r) + r * Math.sin(a);
                rot = 180 + t * 90;
                break;
            }
            case 6: x = 0; y = (h - r) - t * sV; rot = 270; break;
            default: {
                const a = PI + t * (PI / 2);
                x = r + r * Math.cos(a);
                y = r + r * Math.sin(a);
                rot = 270 + t * 90;
                break;
            }
        }

        return {
            opacity: 1,
            transform: [
                { translateX: x - SPOT_W / 2 },
                { translateY: y - SPOT_H / 2 },
                { rotate: `${rot}deg` },
            ],
        };
    });

    const innerRadius = Math.max(radius - borderGap, 0);

    return (
        <View onLayout={onLayout} className="relative" style={style}>
            <Pressable onPress={handlePress} disabled={disabled} className="overflow-hidden" style={shimmerPressableStyle(height, radius, vd.borderColor, backgroundColors ? 'transparent' : background, !!backgroundColors, disabled)}>
                {/* 扫光层：光斑沿边框顺时针移动（disabled/Android 时隐藏） */}
                {btnWidth > 0 && !disabled && !skipShimmer && (
                    <Animated.View style={[SHIMMER_SPOT_BASE, shimmerSpotSize(SPOT_W, SPOT_H, shimmerColor), shimmerAnimStyle]} pointerEvents="none">
                        <LinearGradient
                            colors={['transparent', shimmerColor, shimmerColor, 'transparent'] as [string, string, ...string[]]}
                            locations={[0, 0.25, 0.75, 1]}
                            start={{ x: 0, y: 0.5 }}
                            end={{ x: 1, y: 0.5 }}
                            style={[StyleSheet.absoluteFill, shimmerSpotGradientRadius(SPOT_H)]}
                        />
                    </Animated.View>
                )}

                {/* 背板：覆盖内部，只留 borderGap 边框间隙 */}
                {backgroundColors ? (
                    <LinearGradient
                        colors={backgroundColors}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={[{ position: 'absolute' as const }, shimmerBackdropStyle(borderGap, innerRadius)]}
                    />
                ) : (
                    <View className="absolute" style={shimmerBackdropStyle(borderGap, innerRadius, background)} />
                )}

                {/* 内容 */}
                <View className="flex-1 justify-center items-center z-1">
                    <Text className="text-base font-semibold" style={[{ color: textColor }, textStyle]}>{label}</Text>
                </View>

                {/* 高光：底部微弱内光（模拟 CSS inset shadow） */}
                <LinearGradient
                    colors={['transparent', vd.highlightColor] as [string, string]}
                    style={[StyleSheet.absoluteFillObject, shimmerHighlightRadius(radius)]}
                    pointerEvents="none"
                />
            </Pressable>
        </View>
    );
}
