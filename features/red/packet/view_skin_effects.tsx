/**
 * 礼包卡片皮肤装饰特效：根据皮肤等级渲染不同层级的视觉效果。
 *
 * 等级 → 效果映射：
 *   T1 普通: 无装饰
 *   T2 稀有: 等级徽章
 *   T3 传承: 等级徽章 + SVG 角标
 *   T4 唯一: 等级徽章 + SVG 角标 + 脉冲边框 + 粒子
 *   T5 远古: 等级徽章 + SVG 角标 + 脉冲边框 + 粒子（更多）
 *   T6 太古: 等级徽章 + SVG 角标 + 脉冲边框 + 粒子 + 微光扫描
 *   T7 神话: 全部效果 + 双层脉冲 + 更密粒子 + 角标动画
 *
 * 性能：
 *   - 全部动画走 Reanimated UI 线程，不阻塞 JS
 *   - Android 自动降低粒子数量
 *   - 低等级皮肤直接 return null，零开销
 */
import React, { memo, useEffect, useMemo } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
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
import Svg, { Path } from 'react-native-svg';

import type { SkinColors } from './types';

const IS_ANDROID = Platform.OS === 'android';

/* ──────────────────────────────────────────────────────────
 * 1. SkinCornerDeco — SVG 角标装饰（T3+）
 * ────────────────────────────────────────────────────────── */

const CORNER_SIZE = 18;

/** 单个角标：L 形 SVG 花纹 */
const CornerSvg = memo(function CornerSvg({ color, flip }: { color: string; flip: string }) {
    return (
        <Svg width={CORNER_SIZE} height={CORNER_SIZE} viewBox="0 0 18 18">
            <Path
                d="M0 0 L6 0 L6 2 L2 2 L2 6 L0 6 Z"
                fill={color}
                opacity={0.8}
            />
            <Path
                d="M3 0 L3 1 L1 1 L1 3 L0 3 L0 0 Z"
                fill={color}
                opacity={0.4}
            />
        </Svg>
    );
});

/** 四角角标容器 */
export const SkinCornerDeco = memo(function SkinCornerDeco({ color, tier, radius }: {
    color: string;
    tier: number;
    radius: number;
}) {
    if (tier < 3 || !color || color === 'transparent') return null;

    const offset = Math.max(4, radius * 0.15);

    return (
        <>
            {/* 左上 */}
            <View style={[styles.corner, { top: offset, left: offset }]} pointerEvents="none">
                <CornerSvg color={color} flip="" />
            </View>
            {/* 右上 */}
            <View style={[styles.corner, { top: offset, right: offset, transform: [{ scaleX: -1 }] }]} pointerEvents="none">
                <CornerSvg color={color} flip="h" />
            </View>
            {/* 左下 */}
            <View style={[styles.corner, { bottom: offset, left: offset, transform: [{ scaleY: -1 }] }]} pointerEvents="none">
                <CornerSvg color={color} flip="v" />
            </View>
            {/* 右下 */}
            <View style={[styles.corner, { bottom: offset, right: offset, transform: [{ scaleX: -1 }, { scaleY: -1 }] }]} pointerEvents="none">
                <CornerSvg color={color} flip="hv" />
            </View>
        </>
    );
});

/* ──────────────────────────────────────────────────────────
 * 2. SkinBorderPulse — 脉冲发光边框（T4+）
 * ────────────────────────────────────────────────────────── */

export const SkinBorderPulse = memo(function SkinBorderPulse({ color, tier, radius }: {
    color: string;
    tier: number;
    radius: number;
}) {
    const minTier = 4;
    const skip = tier < minTier || !color || color === 'transparent';
    const opacity1 = useSharedValue(0.2);

    useEffect(() => {
        if (skip) return;
        const dur = tier >= 7 ? 1500 : tier >= 6 ? 2000 : 2500;
        const peak = tier >= 7 ? 0.7 : tier >= 6 ? 0.55 : 0.4;
        opacity1.value = withRepeat(
            withSequence(
                withTiming(peak, { duration: dur, easing: Easing.inOut(Easing.sin) }),
                withTiming(0.15, { duration: dur, easing: Easing.inOut(Easing.sin) }),
            ), -1, true,
        );
        return () => cancelAnimation(opacity1);
    }, [skip]);

    const style1 = useAnimatedStyle(() => ({
        opacity: opacity1.value,
    }));

    if (skip) return null;

    const borderWidth = tier >= 7 ? 2 : 1.5;

    return (
        <>
            <Animated.View
                style={[
                    StyleSheet.absoluteFill,
                    { borderRadius: radius, borderWidth, borderColor: color },
                    style1,
                ]}
                pointerEvents="none"
            />
            {tier >= 7 && <SkinBorderPulseInner color={color} radius={radius} />}
        </>
    );
});

/** T7 双层脉冲：内圈第二层，与第一层交错呼吸 */
const SkinBorderPulseInner = memo(function SkinBorderPulseInner({ color, radius }: {
    color: string;
    radius: number;
}) {
    const opacity = useSharedValue(0.1);

    useEffect(() => {
        opacity.value = withDelay(750, withRepeat(
            withSequence(
                withTiming(0.4, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
                withTiming(0.05, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
            ), -1, true,
        ));
        return () => cancelAnimation(opacity);
    }, []);

    const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

    return (
        <Animated.View
            style={[
                StyleSheet.absoluteFill,
                { borderRadius: radius, borderWidth: 1, borderColor: color },
                style,
            ]}
            pointerEvents="none"
        />
    );
});

/* ──────────────────────────────────────────────────────────
 * 3. SkinParticles — 浮动粒子（T4+）
 * ────────────────────────────────────────────────────────── */

interface ParticleSpec {
    key: number;
    color: string;
    size: number;
    delay: number;
    radiusX: number;
    radiusY: number;
    duration: number;
    startAngle: number;
}

function buildParticleSpecs(tier: number, colors: string[]): ParticleSpec[] {
    if (tier < 4 || colors.length === 0) return [];
    const baseCount = tier >= 7 ? 6 : tier >= 6 ? 4 : tier >= 5 ? 3 : 2;
    // 安卓粒子数量减半，保持流畅
    const count = IS_ANDROID ? Math.max(Math.floor(baseCount / 2), 1) : baseCount;
    const specs: ParticleSpec[] = [];
    for (let i = 0; i < count; i++) {
        specs.push({
            key: i,
            color: colors[i % colors.length],
            size: 2.5 + (i % 3) * 1.2,
            delay: i * 400,
            radiusX: 20 + (i % 4) * 12,
            radiusY: 12 + (i % 3) * 8,
            duration: 2800 + (i % 3) * 800,
            startAngle: (i * 137.5) % 360,
        });
    }
    return specs;
}

/**
 * 单个粒子：用 withRepeat + withSequence 做来回移动（纯声明式，无每帧计算）。
 * 比 Math.cos/sin worklet 方案更省 CPU，尤其在 Android 上。
 */
const Particle = memo(function Particle({ spec }: { spec: ParticleSpec }) {
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const opacity = useSharedValue(0);

    useEffect(() => {
        const halfDur = spec.duration / 2;
        const easeIO = Easing.inOut(Easing.sin);
        translateX.value = withDelay(spec.delay, withRepeat(
            withSequence(
                withTiming(spec.radiusX, { duration: halfDur, easing: easeIO }),
                withTiming(-spec.radiusX, { duration: halfDur, easing: easeIO }),
            ), -1, true,
        ));
        translateY.value = withDelay(spec.delay, withRepeat(
            withSequence(
                withTiming(-spec.radiusY, { duration: halfDur * 0.7, easing: easeIO }),
                withTiming(spec.radiusY, { duration: halfDur * 0.7, easing: easeIO }),
            ), -1, true,
        ));
        opacity.value = withDelay(spec.delay, withRepeat(
            withSequence(
                withTiming(0.7, { duration: 800 }),
                withTiming(0.15, { duration: 900 }),
            ), -1, true,
        ));
        return () => {
            cancelAnimation(translateX);
            cancelAnimation(translateY);
            cancelAnimation(opacity);
        };
    }, []);

    const baseStyle = useMemo(() => ({
        position: 'absolute' as const,
        width: spec.size + 2,
        height: spec.size + 2,
        borderRadius: (spec.size + 2) / 2,
        backgroundColor: spec.color,
    }), [spec.size, spec.color]);

    const animStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
        ],
    }));

    return <Animated.View style={[baseStyle, animStyle]} pointerEvents="none" />;
});

export const SkinParticles = memo(function SkinParticles({ tier, colors }: {
    tier: number;
    colors: string[];
}) {
    const specs = useMemo(() => buildParticleSpecs(tier, colors), [tier, colors]);
    if (specs.length === 0) return null;

    return (
        <View style={styles.particleContainer} pointerEvents="none">
            {specs.map((spec) => <Particle key={spec.key} spec={spec} />)}
        </View>
    );
});

/* ──────────────────────────────────────────────────────────
 * 4. SkinShimmer — 微光扫描（T6+）
 * ────────────────────────────────────────────────────────── */

export const SkinShimmer = memo(function SkinShimmer({ tier, color, radius }: {
    tier: number;
    color: string;
    radius: number;
}) {
    const skip = tier < 6;
    const translateX = useSharedValue(-200);

    useEffect(() => {
        if (skip) return;
        translateX.value = withDelay(1000, withRepeat(
            withSequence(
                withTiming(400, { duration: 2500, easing: Easing.inOut(Easing.quad) }),
                withDelay(3000, withTiming(-200, { duration: 0 })),
            ), -1,
        ));
        return () => cancelAnimation(translateX);
    }, [skip]);

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    if (skip) return null;

    return (
        <View style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]} pointerEvents="none">
            <Animated.View
                style={[
                    {
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        width: 60,
                        backgroundColor: color,
                        opacity: 0.06,
                        transform: [{ skewX: '-20deg' }],
                    },
                    animStyle,
                ]}
            />
        </View>
    );
});

/* ──────────────────────────────────────────────────────────
 * 5. SkinTierBadge — 等级徽章（T2+，在标题行右侧）
 * ────────────────────────────────────────────────────────── */

export const SkinTierBadge = memo(function SkinTierBadge({ tier, sc, label }: {
    tier: number;
    sc: SkinColors;
    label?: string;
}) {
    if (tier < 2 || !label) return null;

    return (
        <View style={[styles.tierBadge, { backgroundColor: sc.tierBadgeBg }]}>
            <Text style={[styles.tierBadgeText, { color: sc.tierBadgeText }]}>
                {label}
            </Text>
        </View>
    );
});

/* ──────────────────────────────────────────────────────────
 * 6. SkinCardEffects — 卡片内所有效果的统一入口
 * ────────────────────────────────────────────────────────── */

/**
 * 卡片特效入口：T3+ 渲染角标/脉冲/粒子/微光。
 * 性能优化：特效延迟 300ms 挂载，让卡片内容先完成首帧渲染，避免列表滚动卡顿。
 */
export const SkinCardEffects = memo(function SkinCardEffects({ tier, sc, radius }: {
    tier: number;
    sc: SkinColors;
    radius: number;
}) {
    const minTier = 3;
    const skip = tier < minTier;

    // hooks 必须在所有条件分支之前调用（React 19 严格执行 hooks 规则）
    const [heavyReady, setHeavyReady] = React.useState(false);
    useEffect(() => {
        if (skip) return;
        const delay = IS_ANDROID ? 800 : 300;
        const id = setTimeout(() => setHeavyReady(true), delay);
        return () => clearTimeout(id);
    }, [skip]);

    if (skip) return null;

    return (
        <>
            <SkinCornerDeco color={sc.cornerColor} tier={tier} radius={radius} />
            {heavyReady && (
                <>
                    <SkinBorderPulse color={sc.glowColor} tier={tier} radius={radius} />
                    <SkinParticles tier={tier} colors={sc.particleColors} />
                    <SkinShimmer tier={tier} color={sc.glowColor} radius={radius} />
                </>
            )}
        </>
    );
});

/* ──────────────────────────────────────────────────────────
 * Styles
 * ────────────────────────────────────────────────────────── */

const styles = StyleSheet.create({
    corner: {
        position: 'absolute',
        zIndex: 1,
    },
    particleContainer: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    tierBadge: {
        paddingHorizontal: 6,
        paddingVertical: 1.5,
        borderRadius: 4,
        marginLeft: 6,
    },
    tierBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
});
