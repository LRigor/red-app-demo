import React, { memo, useCallback, useEffect, useMemo } from 'react';
import { useImmer } from 'use-immer';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { // reanimated：动画在 UI 线程 worklet 中执行，完全脱离 JS 线程和 bridge
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { DECORATION_COUNT_MULTIPLIER, getAccentTheme, type ThemeDecoration as DecoConfig } from '@/shared/styles/accent_themes';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '@/shared/consts/platform';
import { getAccentId, onAccentChange } from '@/shared/hooks/use_theme';

/** 飘落粒子配置参数，集中管理方便调整 */
const PARTICLE_CONFIG = {
  /** 水平位置的边距留白（避免贴边） */
  xPadding: 30,
  /** 初始延迟随机上限（ms），越大粒子越分散出现 */
  maxDelay: 6000,
  /** 飘落基础时长（ms），越小飘落越快 */
  baseDuration: 8000,
  /** 飘落时长随机浮动范围（ms） */
  durationRange: 6000,
  /** 粒子最小尺寸（px） */
  minSize: 12,
  /** 粒子尺寸随机浮动范围（px） */
  sizeRange: 10,
  /** 粒子最小不透明度 */
  minOpacity: 0.08,
  /** 粒子不透明度随机浮动范围 */
  opacityRange: 0.12,
};

interface Particle {
  id: number;
  x: number;
  delay: number;
  duration: number;
  size: number;
  opacity: number;
  /** 水平摆幅（px），预计算避免动画启动时重复随机 */
  drift: number;
}

function generateParticles(count: number): Particle[] {
  const c = PARTICLE_CONFIG;
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * (SCREEN_WIDTH - c.xPadding),
    delay: Math.random() * c.maxDelay,
    duration: c.baseDuration + Math.random() * c.durationRange,
    size: c.minSize + Math.random() * c.sizeRange,
    opacity: c.minOpacity + Math.random() * c.opacityRange,
    drift: (Math.random() > 0.5 ? 1 : -1) * (20 + Math.random() * 30),
  }));
}

/** 飘落粒子（雪花、樱花、落叶等），reanimated worklet 驱动，零 JS 线程开销 */
const FallingParticle = memo(function FallingParticle({ p, emoji }: { p: Particle; emoji: string }) {
  const translateY = useSharedValue(-40); // 从屏幕上方开始
  const translateX = useSharedValue(0);
  const rotation = useSharedValue(0);

  useEffect(() => {
    // withSequence 中 duration:0 的 withTiming 用于每轮循环重置到起始值
    translateY.value = withDelay(p.delay, withRepeat(withSequence(
      withTiming(-40, { duration: 0 }),
      withTiming(SCREEN_HEIGHT + 120, { duration: p.duration, easing: Easing.linear }),
    ), -1));
    translateX.value = withDelay(p.delay, withRepeat(withSequence(
      withTiming(p.drift, { duration: p.duration / 4, easing: Easing.inOut(Easing.ease) }),
      withTiming(0, { duration: p.duration / 4, easing: Easing.inOut(Easing.ease) }),
      withTiming(-p.drift, { duration: p.duration / 4, easing: Easing.inOut(Easing.ease) }),
      withTiming(0, { duration: p.duration / 4, easing: Easing.inOut(Easing.ease) }),
    ), -1));
    rotation.value = withDelay(p.delay, withRepeat(withSequence(
      withTiming(0, { duration: 0 }),
      withTiming(360, { duration: p.duration, easing: Easing.linear }),
    ), -1));
    return () => { cancelAnimation(translateY); cancelAnimation(translateX); cancelAnimation(rotation); };
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { translateX: translateX.value }, { rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View style={[{ position: 'absolute', left: p.x, top: 0, opacity: p.opacity }, animStyle]}>
      <Text style={{ fontSize: p.size }}>{emoji}</Text>
    </Animated.View>
  );
});

/** 上升粒子（火焰等从底部升起、逐渐缩小变淡），reanimated worklet 驱动 */
const RisingParticle = memo(function RisingParticle({ p, emoji }: { p: Particle; emoji: string }) {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(1);
  // 上升距离：屏幕高度的 60%~90%，仅计算一次
  const riseDistance = useMemo(() => -(SCREEN_HEIGHT * 0.6 + Math.random() * SCREEN_HEIGHT * 0.3), []);

  useEffect(() => {
    const smallDrift = p.drift * 0.5; // 上升粒子摆幅较小
    const dur = p.duration;
    translateY.value = withDelay(p.delay, withRepeat(withSequence(
      withTiming(0, { duration: 0 }),
      withTiming(riseDistance, { duration: dur, easing: Easing.out(Easing.quad) }),
    ), -1));
    translateX.value = withDelay(p.delay, withRepeat(withSequence(
      withTiming(smallDrift, { duration: dur / 3, easing: Easing.inOut(Easing.ease) }),
      withTiming(-smallDrift, { duration: dur / 3, easing: Easing.inOut(Easing.ease) }),
      withTiming(0, { duration: dur / 3, easing: Easing.inOut(Easing.ease) }),
    ), -1));
    opacity.value = withDelay(p.delay, withRepeat(withSequence(
      withTiming(0, { duration: 0 }),
      withTiming(0.5, { duration: dur * 0.1, easing: Easing.ease }),
      withTiming(0.25, { duration: dur * 0.5, easing: Easing.linear }),
      withTiming(0, { duration: dur * 0.4, easing: Easing.in(Easing.ease) }),
    ), -1));
    scale.value = withDelay(p.delay, withRepeat(withSequence(
      withTiming(1, { duration: 0 }),
      withTiming(0.3, { duration: dur, easing: Easing.in(Easing.quad) }),
    ), -1));
    return () => { cancelAnimation(translateY); cancelAnimation(translateX); cancelAnimation(opacity); cancelAnimation(scale); };
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { translateX: translateX.value }, { scale: scale.value }],
  }));

  return (
    <Animated.View style={[{ position: 'absolute', left: p.x, top: SCREEN_HEIGHT - 20 }, animStyle]}>
      <Text style={{ fontSize: p.size }}>{emoji}</Text>
    </Animated.View>
  );
});

/** 静态光晕圆（纯色主题用，零动画开销） */
function GlowOrb({ x, y, size, color, opacity }: { x: number; y: number; size: number; color: string; opacity: number }) {
  return (
    <View style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size / 2, backgroundColor: color, opacity }} />
  );
}

interface GlowConfig { x: number; y: number; size: number; opacity: number }

const GLOW_POSITIONS: GlowConfig[] = [
  { x: -40, y: 60, size: 200, opacity: 0.06 },
  { x: SCREEN_WIDTH - 100, y: 200, size: 160, opacity: 0.05 },
  { x: 30, y: 400, size: 180, opacity: 0.04 },
];

function ThemeDecorationInner() {
  const reduceMotion = useReducedMotion(); // 尊重系统「减弱动态效果」无障碍设置
  const [decoration, setDecoration] = useImmer<DecoConfig | undefined>(undefined);

  const loadDecoration = useCallback(() => {
    const id = getAccentId();
    const theme = getAccentTheme(id);
    setDecoration(theme.decoration);
  }, []);

  useEffect(() => { loadDecoration(); return onAccentChange(loadDecoration); }, [loadDecoration]);

  const particles = useMemo(() => {
    if (!decoration || (decoration.type !== 'falling' && decoration.type !== 'rising')) return [];
    return generateParticles(Math.round((decoration.count ?? 4) * DECORATION_COUNT_MULTIPLIER));
  }, [decoration]);

  // 系统开启「减弱动态效果」或无装饰配置时，直接跳过渲染
  if (!decoration || reduceMotion) return null;

  if (decoration.type === 'falling' && decoration.emoji) {
    return (
      <View style={s.container} pointerEvents="none">
        {particles.map((p) => <FallingParticle key={p.id} p={p} emoji={decoration.emoji!} />)}
      </View>
    );
  }

  if (decoration.type === 'rising' && decoration.emoji) {
    return (
      <View style={s.container} pointerEvents="none">
        {particles.map((p) => <RisingParticle key={p.id} p={p} emoji={decoration.emoji!} />)}
      </View>
    );
  }

  if (decoration.type === 'glow' && decoration.color) {
    const orbs = GLOW_POSITIONS.slice(0, Math.round((decoration.count ?? 3) * DECORATION_COUNT_MULTIPLIER));
    return (
      <View style={s.container} pointerEvents="none">
        {orbs.map((g, i) => <GlowOrb key={i} x={g.x} y={g.y} size={g.size} color={decoration.color!} opacity={g.opacity} />)}
      </View>
    );
  }

  return null;
}

const s = StyleSheet.create({
  container: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },
});

export default memo(ThemeDecorationInner);
