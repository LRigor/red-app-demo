/**
 * 礼包皮肤专属 SVG 图标（替代系统 emoji，带动效）。
 *
 * 每个等级一个独立图标组件，统一入口 SkinHeaderIcon 根据 tier 分发。
 * 动画全部走 Reanimated UI 线程。
 */
import React, { memo, useEffect } from 'react';
import { Platform, Text, View } from 'react-native';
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
import Svg, { Circle, Defs, LinearGradient as SvgGrad, Path, Polygon, Rect, Stop } from 'react-native-svg';

const AnimatedView = Animated.View;
const S = 36;

/* ══════════════════════════════════════════
 * T2 稀有 · 翡翠宝石（呼吸缩放）
 * ══════════════════════════════════════════ */

const GemIcon = memo(function GemIcon() {
    const scale = useSharedValue(1);
    useEffect(() => {
        scale.value = withRepeat(
            withSequence(
                withTiming(1.1, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
                withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
            ), -1, true,
        );
        return () => cancelAnimation(scale);
    }, []);
    const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    return (
        <AnimatedView style={style}>
            <Svg width={S} height={S} viewBox="0 0 36 36">
                <Defs>
                    <SvgGrad id="gem" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0" stopColor="#66BB6A" />
                        <Stop offset="0.5" stopColor="#43A047" />
                        <Stop offset="1" stopColor="#2E7D32" />
                    </SvgGrad>
                </Defs>
                {/* 宝石主体 */}
                <Polygon points="18,3 30,13 25,33 11,33 6,13" fill="url(#gem)" />
                {/* 顶面高光 */}
                <Polygon points="18,3 30,13 18,10 6,13" fill="#A5D6A7" opacity={0.5} />
                {/* 中线 */}
                <Path d="M6 13 L18 10 L30 13" stroke="#E8F5E9" strokeWidth={0.8} fill="none" opacity={0.6} />
                {/* 内部折射线 */}
                <Path d="M18 10 L11 33 M18 10 L25 33" stroke="#C8E6C9" strokeWidth={0.5} fill="none" opacity={0.35} />
            </Svg>
        </AnimatedView>
    );
});

/* ══════════════════════════════════════════
 * T3 传承 · 冰晶（微光扫描）
 * ══════════════════════════════════════════ */

const CrystalIcon = memo(function CrystalIcon() {
    const rot = useSharedValue(0);
    const glow = useSharedValue(0.25);
    useEffect(() => {
        rot.value = withRepeat(
            withTiming(360, { duration: 8000, easing: Easing.linear }), -1,
        );
        glow.value = withRepeat(
            withSequence(
                withTiming(0.6, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
                withTiming(0.2, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
            ), -1, true,
        );
        return () => { cancelAnimation(rot); cancelAnimation(glow); };
    }, []);
    const rotStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${rot.value}deg` }],
    }));
    const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

    return (
        <View style={{ width: S, height: S, alignItems: 'center', justifyContent: 'center' }}>
            {/* 缓慢旋转的外环光弧 */}
            <AnimatedView style={[{ position: 'absolute', width: S, height: S }, rotStyle]} pointerEvents="none">
                <Svg width={S} height={S} viewBox="0 0 36 36">
                    <Circle cx={18} cy={18} r={16} fill="none" stroke="#90CAF9" strokeWidth={1} opacity={0.3} strokeDasharray="8 12" />
                </Svg>
            </AnimatedView>
            {/* 冰晶主体 */}
            <Svg width={S} height={S} viewBox="0 0 36 36">
                <Defs>
                    <SvgGrad id="ice" x1="0" y1="0" x2="0.5" y2="1">
                        <Stop offset="0" stopColor="#42A5F5" />
                        <Stop offset="0.5" stopColor="#1976D2" />
                        <Stop offset="1" stopColor="#0D47A1" />
                    </SvgGrad>
                </Defs>
                <Polygon points="18,2 30,10 30,26 18,34 6,26 6,10" fill="url(#ice)" />
                <Path d="M18 2 L18 34 M6 10 L30 26 M30 10 L6 26" stroke="#90CAF9" strokeWidth={0.6} opacity={0.4} />
            </Svg>
            {/* 中心高光呼吸 */}
            <AnimatedView
                style={[
                    { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#BBDEFB' },
                    glowStyle,
                ]}
                pointerEvents="none"
            />
        </View>
    );
});

/* ══════════════════════════════════════════
 * T4 唯一 · 琥珀星（暖光脉冲，AION 黄装）
 * ══════════════════════════════════════════ */

const AmberStarIcon = memo(function AmberStarIcon() {
    const glow = useSharedValue(0.3);
    const scale = useSharedValue(1);
    useEffect(() => {
        glow.value = withRepeat(
            withSequence(
                withTiming(0.6, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
                withTiming(0.2, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
            ), -1, true,
        );
        scale.value = withRepeat(
            withSequence(
                withTiming(1.05, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
                withTiming(0.97, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
            ), -1, true,
        );
        return () => { cancelAnimation(glow); cancelAnimation(scale); };
    }, []);
    const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));
    const starStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    return (
        <View style={{ width: S, height: S, alignItems: 'center', justifyContent: 'center' }}>
            <AnimatedView
                style={[
                    { position: 'absolute', width: S + 4, height: S + 4, borderRadius: (S + 4) / 2, backgroundColor: '#FFC107' },
                    glowStyle,
                ]}
                pointerEvents="none"
            />
            <AnimatedView style={starStyle}>
                <Svg width={S} height={S} viewBox="0 0 36 36">
                    <Defs>
                        <SvgGrad id="amber" x1="0" y1="0" x2="1" y2="1">
                            <Stop offset="0" stopColor="#FFE082" />
                            <Stop offset="0.5" stopColor="#FFC107" />
                            <Stop offset="1" stopColor="#FFA000" />
                        </SvgGrad>
                    </Defs>
                    <Polygon
                        points="18,3 21.5,13.5 33,13.5 24,20.5 27,31.5 18,25 9,31.5 12,20.5 3,13.5 14.5,13.5"
                        fill="url(#amber)"
                    />
                    <Circle cx={18} cy={18} r={3.5} fill="#FFF8E1" opacity={0.5} />
                </Svg>
            </AnimatedView>
        </View>
    );
});

/* ══════════════════════════════════════════
 * T7 神话 · 虚空水晶球（紫色系，呼吸 + 光晕）
 * ══════════════════════════════════════════ */

const VoidOrbIcon = memo(function VoidOrbIcon() {
    const pulse = useSharedValue(1);
    const innerGlow = useSharedValue(0.4);
    useEffect(() => {
        pulse.value = withRepeat(
            withSequence(
                withTiming(1.06, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
                withTiming(0.96, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
            ), -1, true,
        );
        innerGlow.value = withRepeat(
            withSequence(
                withTiming(0.7, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
                withTiming(0.25, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
            ), -1, true,
        );
        return () => { cancelAnimation(pulse); cancelAnimation(innerGlow); };
    }, []);
    const orbStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
    const glowStyle = useAnimatedStyle(() => ({ opacity: innerGlow.value }));

    return (
        <View style={{ width: S, height: S, alignItems: 'center', justifyContent: 'center' }}>
            <AnimatedView
                style={[
                    { position: 'absolute', width: S + 4, height: S + 4, borderRadius: (S + 4) / 2, backgroundColor: '#AB47BC' },
                    glowStyle,
                ]}
                pointerEvents="none"
            />
            <AnimatedView style={orbStyle}>
                <Svg width={S} height={S} viewBox="0 0 36 36">
                    <Defs>
                        <SvgGrad id="void" x1="0.3" y1="0" x2="0.7" y2="1">
                            <Stop offset="0" stopColor="#CE93D8" />
                            <Stop offset="0.4" stopColor="#8E24AA" />
                            <Stop offset="1" stopColor="#4A148C" />
                        </SvgGrad>
                        <SvgGrad id="voidShine" x1="0.3" y1="0" x2="0.7" y2="0.5">
                            <Stop offset="0" stopColor="#F3E5F5" stopOpacity="0.7" />
                            <Stop offset="1" stopColor="#CE93D8" stopOpacity="0" />
                        </SvgGrad>
                    </Defs>
                    <Circle cx={18} cy={17} r={13} fill="url(#void)" />
                    <Path d="M10 12 Q14 6 24 10" stroke="#F3E5F5" strokeWidth={1.5} fill="none" opacity={0.5} />
                    <Circle cx={14} cy={13} r={2.5} fill="url(#voidShine)" />
                    <Path d="M11 28 Q12 31 18 32 Q24 31 25 28 L24 26 Q18 28 12 26 Z" fill="#7B1FA2" opacity={0.7} />
                    <Path d="M12 26 Q18 29 24 26" stroke="#CE93D8" strokeWidth={0.8} fill="none" opacity={0.5} />
                </Svg>
            </AnimatedView>
        </View>
    );
});

/* ══════════════════════════════════════════
 * T5 远古 · 暗金烈焰（闪烁 + 微摇）
 * ══════════════════════════════════════════ */

const FlameIcon = memo(function FlameIcon() {
    const flicker = useSharedValue(1);
    const sway = useSharedValue(0);
    useEffect(() => {
        flicker.value = withRepeat(
            withSequence(
                withTiming(0.7, { duration: 300 }),
                withTiming(1, { duration: 400 }),
                withTiming(0.85, { duration: 250 }),
                withTiming(1, { duration: 350 }),
            ), -1,
        );
        sway.value = withRepeat(
            withSequence(
                withTiming(3, { duration: 800, easing: Easing.inOut(Easing.sin) }),
                withTiming(-3, { duration: 800, easing: Easing.inOut(Easing.sin) }),
            ), -1, true,
        );
        return () => { cancelAnimation(flicker); cancelAnimation(sway); };
    }, []);
    const style = useAnimatedStyle(() => ({
        opacity: flicker.value,
        transform: [{ rotate: `${sway.value}deg` }],
    }));

    return (
        <AnimatedView style={style}>
            <Svg width={S} height={S} viewBox="0 0 36 36">
                <Defs>
                    <SvgGrad id="flame" x1="0.5" y1="0" x2="0.5" y2="1">
                        <Stop offset="0" stopColor="#FFD700" />
                        <Stop offset="0.4" stopColor="#FF8F00" />
                        <Stop offset="0.8" stopColor="#E65100" />
                        <Stop offset="1" stopColor="#BF360C" />
                    </SvgGrad>
                    <SvgGrad id="flameInner" x1="0.5" y1="0" x2="0.5" y2="1">
                        <Stop offset="0" stopColor="#FFF8E1" />
                        <Stop offset="0.5" stopColor="#FFE082" />
                        <Stop offset="1" stopColor="#FFA000" />
                    </SvgGrad>
                </Defs>
                {/* 外焰 */}
                <Path
                    d="M18 2 C18 2 28 12 28 22 C28 28 24 34 18 34 C12 34 8 28 8 22 C8 12 18 2 18 2 Z"
                    fill="url(#flame)"
                />
                {/* 内焰 */}
                <Path
                    d="M18 14 C18 14 23 19 23 24 C23 27.5 21 30 18 30 C15 30 13 27.5 13 24 C13 19 18 14 18 14 Z"
                    fill="url(#flameInner)"
                />
            </Svg>
        </AnimatedView>
    );
});

/* ══════════════════════════════════════════
 * T6 太古 · 极光球（缓慢旋转 + 呼吸）
 * ══════════════════════════════════════════ */

const AuroraIcon = memo(function AuroraIcon() {
    const rotation = useSharedValue(0);
    const pulse = useSharedValue(1);
    useEffect(() => {
        rotation.value = withRepeat(
            withTiming(360, { duration: 6000, easing: Easing.linear }), -1,
        );
        pulse.value = withRepeat(
            withSequence(
                withTiming(1.08, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
                withTiming(0.95, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
            ), -1, true,
        );
        return () => { cancelAnimation(rotation); cancelAnimation(pulse); };
    }, []);
    const style = useAnimatedStyle(() => ({
        transform: [{ rotate: `${rotation.value}deg` }, { scale: pulse.value }],
    }));

    return (
        <AnimatedView style={style}>
            <Svg width={S} height={S} viewBox="0 0 36 36">
                <Defs>
                    <SvgGrad id="aurora1" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0" stopColor="#80CBC4" />
                        <Stop offset="0.5" stopColor="#4DB6AC" />
                        <Stop offset="1" stopColor="#00897B" />
                    </SvgGrad>
                    <SvgGrad id="aurora2" x1="1" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor="#CE93D8" />
                        <Stop offset="1" stopColor="#90CAF9" />
                    </SvgGrad>
                </Defs>
                {/* 外环 */}
                <Circle cx={18} cy={18} r={15} fill="none" stroke="url(#aurora1)" strokeWidth={2.5} opacity={0.7} />
                {/* 内环交叉 */}
                <Circle cx={18} cy={18} r={10} fill="none" stroke="url(#aurora2)" strokeWidth={2} opacity={0.5} />
                {/* 核心光球 */}
                <Circle cx={18} cy={18} r={6} fill="url(#aurora1)" />
                <Circle cx={18} cy={18} r={3} fill="#E0F2F1" opacity={0.6} />
                {/* 光弧 */}
                <Path d="M8 10 Q18 4 28 10" stroke="#B2DFDB" strokeWidth={1.2} fill="none" opacity={0.5} />
                <Path d="M8 26 Q18 32 28 26" stroke="#CE93D8" strokeWidth={1} fill="none" opacity={0.4} />
            </Svg>
        </AnimatedView>
    );
});

/* ══════════════════════════════════════════
 * T7 神话 · 闪电（闪光脉冲 + 光晕）
 * ══════════════════════════════════════════ */

const BoltIcon = memo(function BoltIcon() {
    const flash = useSharedValue(1);
    const haloScale = useSharedValue(0.8);
    useEffect(() => {
        flash.value = withRepeat(
            withSequence(
                withTiming(0.5, { duration: 100 }),
                withTiming(1, { duration: 150 }),
                withTiming(0.6, { duration: 80 }),
                withTiming(1, { duration: 200 }),
                withDelay(2000, withTiming(1, { duration: 0 })),
            ), -1,
        );
        haloScale.value = withRepeat(
            withSequence(
                withTiming(1.15, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
                withTiming(0.85, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
            ), -1, true,
        );
        return () => { cancelAnimation(flash); cancelAnimation(haloScale); };
    }, []);
    const boltStyle = useAnimatedStyle(() => ({ opacity: flash.value }));
    const haloStyle = useAnimatedStyle(() => ({ transform: [{ scale: haloScale.value }], opacity: 0.3 }));

    return (
        <View style={{ width: S, height: S }}>
            {/* 底层光晕 */}
            <AnimatedView
                style={[
                    { position: 'absolute', top: 0, left: 0, width: S, height: S, borderRadius: S / 2, backgroundColor: '#FFD700' },
                    haloStyle,
                ]}
                pointerEvents="none"
            />
            <AnimatedView style={boltStyle}>
                <Svg width={S} height={S} viewBox="0 0 36 36">
                    <Defs>
                        <SvgGrad id="bolt" x1="0.5" y1="0" x2="0.5" y2="1">
                            <Stop offset="0" stopColor="#FFFFFF" />
                            <Stop offset="0.3" stopColor="#FFD700" />
                            <Stop offset="1" stopColor="#FFA000" />
                        </SvgGrad>
                    </Defs>
                    {/* 闪电主体 */}
                    <Path
                        d="M20 2 L10 18 L16 18 L13 34 L27 15 L20 15 L24 2 Z"
                        fill="url(#bolt)"
                    />
                    {/* 高光边缘 */}
                    <Path
                        d="M20 2 L10 18 L16 18 L13 34 L27 15 L20 15 L24 2 Z"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth={0.6}
                        opacity={0.5}
                    />
                </Svg>
            </AnimatedView>
        </View>
    );
});

/* ══════════════════════════════════════════
 * T8 黑金 · 皇冠（金色微光）
 * ══════════════════════════════════════════ */

const CrownIcon = memo(function CrownIcon() {
    const glow = useSharedValue(0.15);
    useEffect(() => {
        glow.value = withRepeat(
            withSequence(
                withTiming(0.4, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
                withTiming(0.1, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
            ), -1, true,
        );
        return () => cancelAnimation(glow);
    }, []);
    const haloStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

    return (
        <View style={{ width: S, height: S, alignItems: 'center', justifyContent: 'center' }}>
            {/* 底层光晕（在 SVG 下方） */}
            <AnimatedView
                style={[
                    { position: 'absolute', width: S + 6, height: S + 6, borderRadius: (S + 6) / 2, backgroundColor: '#FFD700' },
                    haloStyle,
                ]}
                pointerEvents="none"
            />
            {/* 皇冠 SVG（最上层，清晰可见） */}
            <Svg width={S} height={S} viewBox="0 0 36 36">
                <Defs>
                    <SvgGrad id="crown" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0" stopColor="#FFD700" />
                        <Stop offset="0.5" stopColor="#DAA520" />
                        <Stop offset="1" stopColor="#B8860B" />
                    </SvgGrad>
                </Defs>
                <Path d="M4 28 L4 13 L11 19 L18 6 L25 19 L32 13 L32 28 Z" fill="url(#crown)" />
                <Rect x={4} y={28} width={28} height={4} rx={1.5} fill="#DAA520" />
                {/* 宝石用深色底 + 亮色面，增加对比 */}
                <Circle cx={11} cy={24} r={2.2} fill="#8B6914" />
                <Circle cx={11} cy={23.5} r={1.5} fill="#FFF8E1" opacity={0.8} />
                <Circle cx={18} cy={22} r={2.8} fill="#8B6914" />
                <Circle cx={18} cy={21.5} r={2} fill="#FFF8E1" opacity={0.85} />
                <Circle cx={25} cy={24} r={2.2} fill="#8B6914" />
                <Circle cx={25} cy={23.5} r={1.5} fill="#FFF8E1" opacity={0.8} />
                {/* 皇冠尖端高光 */}
                <Circle cx={18} cy={7.5} r={1.2} fill="#FFF8E1" opacity={0.6} />
            </Svg>
        </View>
    );
});

/* ══════════════════════════════════════════
 * 🔥 燃烧火焰（进行中）：2 个 0→1 线性循环 + 1 AnimatedView
 * 快周期驱动摇曳闪烁，慢周期驱动升腾伸缩，全 UI worklet
 * ══════════════════════════════════════════ */

const PI2 = Math.PI * 2;

const LiveFireIcon = memo(function LiveFireIcon() {
    // 快周期 ~700ms：摇曳 + 闪烁
    const fast = useSharedValue(0);
    // 慢周期 ~2800ms：升腾 + 拉伸
    const slow = useSharedValue(0);

    useEffect(() => {
        fast.value = withRepeat(withTiming(1, { duration: 700, easing: Easing.linear }), -1);
        slow.value = withRepeat(withTiming(1, { duration: 2800, easing: Easing.linear }), -1);
        return () => { cancelAnimation(fast); cancelAnimation(slow); };
    }, []);

    const style = useAnimatedStyle(() => {
        'worklet';
        const f = fast.value;
        const s = slow.value;
        // 摇曳：快慢叠加产生不规则舞动
        const sway = Math.sin(f * PI2) * 3.5 + Math.sin(s * PI2 * 2) * 2;
        // 闪烁：多频叠加模拟忽明忽暗
        const flicker = 0.88 + Math.sin(f * PI2 * 2.3) * 0.08 + Math.sin(f * PI2) * 0.04;
        // 升腾：缓慢上浮再回落
        const riseY = Math.sin(s * PI2) * -2.5;
        // 拉伸：上升时火焰变高变窄
        const stretchY = 1 + Math.sin(s * PI2) * 0.07;
        const squeezeX = 1 - Math.sin(s * PI2) * 0.03;
        return {
            opacity: flicker,
            transform: [
                { translateY: riseY },
                { rotate: `${sway}deg` },
                { scaleX: squeezeX },
                { scaleY: stretchY },
            ],
        };
    });

    return (
        <AnimatedView style={style}>
            <Svg width={S} height={S} viewBox="0 0 36 36">
                <Defs>
                    <SvgGrad id="lfire_out" x1="0.5" y1="0" x2="0.5" y2="1">
                        <Stop offset="0" stopColor="#FF6F00" />
                        <Stop offset="0.3" stopColor="#FF5722" />
                        <Stop offset="0.7" stopColor="#E64A19" />
                        <Stop offset="1" stopColor="#BF360C" />
                    </SvgGrad>
                    <SvgGrad id="lfire_mid" x1="0.5" y1="0" x2="0.5" y2="1">
                        <Stop offset="0" stopColor="#FFCA28" />
                        <Stop offset="0.5" stopColor="#FF9800" />
                        <Stop offset="1" stopColor="#F57C00" />
                    </SvgGrad>
                    <SvgGrad id="lfire_in" x1="0.5" y1="0.2" x2="0.5" y2="1">
                        <Stop offset="0" stopColor="#FFFFFF" />
                        <Stop offset="0.3" stopColor="#FFF9C4" />
                        <Stop offset="1" stopColor="#FFEB3B" />
                    </SvgGrad>
                </Defs>
                {/* 外焰 */}
                <Path
                    d="M18 1 C18 1 8 10 8 20 C8 24 9 27 11 29.5 C7 25 10 18 14 15 C12 22 13 26 15 29 C14 26 15 20 18 16 C21 20 22 26 21 29 C23 26 24 22 22 15 C26 18 29 25 25 29.5 C27 27 28 24 28 20 C28 10 18 1 18 1 Z"
                    fill="url(#lfire_out)"
                />
                {/* 中焰 */}
                <Path
                    d="M18 8 C18 8 12 15 12 22 C12 26 14 29 16 31 C14 28 15 23 17 20 C19 24 19 28 18 31 C20 29 22 26 22 22 C22 15 18 8 18 8 Z"
                    fill="url(#lfire_mid)"
                />
                {/* 内焰核心 */}
                <Path
                    d="M18 18 C18 18 15 22 15 25.5 C15 28 16.2 30 18 31 C19.8 30 21 28 21 25.5 C21 22 18 18 18 18 Z"
                    fill="url(#lfire_in)"
                />
                {/* 静态火星装饰 */}
                <Circle cx={12} cy={6} r={1.2} fill="#FFEB3B" opacity={0.7} />
                <Circle cx={24} cy={8} r={1} fill="#FF9800" opacity={0.6} />
            </Svg>
        </AnimatedView>
    );
});

/* ══════════════════════════════════════════
 * 🎆 烟花（已结束）：3 个 AnimatedView + 3 个静态 SVG
 * 每组只用 scale + opacity 做绽放，零 JS 线程计算
 * ══════════════════════════════════════════ */

const FW = 28;

const EndedFireworksIcon = memo(function EndedFireworksIcon() {
    const s1 = useSharedValue(0);
    const s2 = useSharedValue(0);
    const s3 = useSharedValue(0);

    useEffect(() => {
        const cycle = 2400;
        const expand = 900;
        const hold = cycle - expand;
        // 三组错开 800ms，scale 0.15→1 快速扩散后停留
        s1.value = withRepeat(withSequence(
            withTiming(0.15, { duration: 0 }),
            withTiming(1, { duration: expand, easing: Easing.out(Easing.cubic) }),
            withTiming(1, { duration: hold }),
        ), -1);
        s2.value = withRepeat(withDelay(800, withSequence(
            withTiming(0.15, { duration: 0 }),
            withTiming(1, { duration: expand, easing: Easing.out(Easing.cubic) }),
            withTiming(1, { duration: hold }),
        )), -1);
        s3.value = withRepeat(withDelay(1600, withSequence(
            withTiming(0.15, { duration: 0 }),
            withTiming(1, { duration: expand, easing: Easing.out(Easing.cubic) }),
            withTiming(1, { duration: hold }),
        )), -1);
        return () => { cancelAnimation(s1); cancelAnimation(s2); cancelAnimation(s3); };
    }, []);

    // opacity 跟 scale 联动：出现 → 保持 → 消散，全在 UI 线程
    const a1 = useAnimatedStyle(() => {
        const p = s1.value;
        const op = p < 0.3 ? p / 0.3 : p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
        return { transform: [{ scale: p }], opacity: Math.max(op, 0) };
    });
    const a2 = useAnimatedStyle(() => {
        const p = s2.value;
        const op = p < 0.3 ? p / 0.3 : p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
        return { transform: [{ scale: p }], opacity: Math.max(op, 0) };
    });
    const a3 = useAnimatedStyle(() => {
        const p = s3.value;
        const op = p < 0.3 ? p / 0.3 : p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
        return { transform: [{ scale: p }], opacity: Math.max(op, 0) };
    });

    return (
        <View style={{ width: FW, height: FW, overflow: 'visible' }}>
            {/* 第 1 组：左上，金红 */}
            <AnimatedView style={[{ position: 'absolute', top: -4, left: -2, width: FW, height: FW }, a1]} pointerEvents="none">
                <Svg width={FW} height={FW} viewBox="0 0 28 28">
                    <Circle cx={14} cy={14} r={1.5} fill="#FFF" />
                    <Path d="M14 14 L8 4" stroke="#FF6B6B" strokeWidth={1.3} strokeLinecap="round" />
                    <Path d="M14 14 L4 10" stroke="#FFD700" strokeWidth={1.1} strokeLinecap="round" />
                    <Path d="M14 14 L20 4" stroke="#FFEB3B" strokeWidth={1.3} strokeLinecap="round" />
                    <Path d="M14 14 L24 10" stroke="#FF9800" strokeWidth={1.1} strokeLinecap="round" />
                    <Path d="M14 14 L6 18" stroke="#FFC107" strokeWidth={1} strokeLinecap="round" />
                    <Path d="M14 14 L22 18" stroke="#FF5722" strokeWidth={1} strokeLinecap="round" />
                    <Circle cx={8} cy={4} r={1.2} fill="#FF6B6B" />
                    <Circle cx={20} cy={4} r={1.2} fill="#FFEB3B" />
                    <Circle cx={4} cy={10} r={1} fill="#FFD700" />
                    <Circle cx={24} cy={10} r={1} fill="#FF9800" />
                </Svg>
            </AnimatedView>
            {/* 第 2 组：右侧，紫蓝 */}
            <AnimatedView style={[{ position: 'absolute', top: 0, right: -6, width: FW, height: FW }, a2]} pointerEvents="none">
                <Svg width={FW} height={FW} viewBox="0 0 28 28">
                    <Circle cx={14} cy={14} r={1.5} fill="#FFF" />
                    <Path d="M14 14 L8 5" stroke="#7C4DFF" strokeWidth={1.3} strokeLinecap="round" />
                    <Path d="M14 14 L22 5" stroke="#E040FB" strokeWidth={1.3} strokeLinecap="round" />
                    <Path d="M14 14 L4 14" stroke="#448AFF" strokeWidth={1.1} strokeLinecap="round" />
                    <Path d="M14 14 L24 14" stroke="#82B1FF" strokeWidth={1.1} strokeLinecap="round" />
                    <Path d="M14 14 L8 23" stroke="#E040FB" strokeWidth={1} strokeLinecap="round" />
                    <Path d="M14 14 L22 23" stroke="#7C4DFF" strokeWidth={1} strokeLinecap="round" />
                    <Circle cx={8} cy={5} r={1.2} fill="#7C4DFF" />
                    <Circle cx={22} cy={5} r={1.2} fill="#E040FB" />
                    <Circle cx={4} cy={14} r={1} fill="#448AFF" />
                    <Circle cx={24} cy={14} r={1} fill="#82B1FF" />
                </Svg>
            </AnimatedView>
            {/* 第 3 组：底部，绿金 */}
            <AnimatedView style={[{ position: 'absolute', bottom: -6, left: 0, width: FW, height: FW }, a3]} pointerEvents="none">
                <Svg width={FW} height={FW} viewBox="0 0 28 28">
                    <Circle cx={14} cy={14} r={1.5} fill="#FFF" />
                    <Path d="M14 14 L6 6" stroke="#69F0AE" strokeWidth={1.3} strokeLinecap="round" />
                    <Path d="M14 14 L22 6" stroke="#FFD740" strokeWidth={1.3} strokeLinecap="round" />
                    <Path d="M14 14 L3 16" stroke="#B2FF59" strokeWidth={1.1} strokeLinecap="round" />
                    <Path d="M14 14 L25 16" stroke="#76FF03" strokeWidth={1.1} strokeLinecap="round" />
                    <Path d="M14 14 L8 24" stroke="#69F0AE" strokeWidth={1} strokeLinecap="round" />
                    <Path d="M14 14 L20 24" stroke="#FFD740" strokeWidth={1} strokeLinecap="round" />
                    <Circle cx={6} cy={6} r={1.2} fill="#69F0AE" />
                    <Circle cx={22} cy={6} r={1.2} fill="#FFD740" />
                    <Circle cx={8} cy={24} r={1} fill="#69F0AE" />
                    <Circle cx={20} cy={24} r={1} fill="#FFD740" />
                </Svg>
            </AnimatedView>
        </View>
    );
});

/* ══════════════════════════════════════════
 * 状态图标入口：进行中 → 火焰，已结束 → 烟花
 * ══════════════════════════════════════════ */

export const StatusIcon = memo(function StatusIcon({ isLive }: { isLive: boolean }) {
    return isLive ? <LiveFireIcon /> : <EndedFireworksIcon />;
});

/* ══════════════════════════════════════════
 * 统一入口：根据 tier 分发图标
 * ══════════════════════════════════════════ */

export const SkinHeaderIcon = memo(function SkinHeaderIcon({ tier }: { tier: number }) {
    switch (tier) {
        case 2: return <GemIcon />;
        case 3: return <CrystalIcon />;
        case 4: return <AmberStarIcon />;
        case 5: return <FlameIcon />;
        case 6: return <AuroraIcon />;
        case 7: return <VoidOrbIcon />;
        case 8: return <CrownIcon />;
        default: return null;
    }
});
