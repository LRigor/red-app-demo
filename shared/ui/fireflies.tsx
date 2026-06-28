/**
 * 萤火虫飘动特效：围绕父容器中心做椭圆轨迹 + 呼吸闪烁。
 *
 * 性能优化：
 * - 静态样式提取到组件外，useAnimatedStyle 只返回变化的 transform + opacity
 * - 去掉 shadow（Android 上开销大），用半透明大圆模拟发光
 * - 动画全部跑在 UI 线程（Reanimated worklet），不阻塞 JS
 * - memo 包裹，configs 不变时不重渲染
 */
import React, { memo, useEffect, useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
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

interface FireflyConfig {
    delay: number;
    radius: number;
    duration: number;
    size: number;
    color: string;
}

interface FirefliesProps {
    configs?: FireflyConfig[];
}

/** 默认萤火虫配置：Android 2 只 + 小半径，iOS 3 只 */
const DEFAULT_CONFIGS: FireflyConfig[] = Platform.OS === 'android'
    ? [
        { delay: 0, radius: 16, duration: 3200, size: 3, color: '#FFD700' },
        { delay: 500, radius: 14, duration: 2800, size: 3, color: '#FBBF24' },
    ]
    : [
        { delay: 0, radius: 22, duration: 3000, size: 4, color: '#FFD700' },
        { delay: 400, radius: 18, duration: 2400, size: 3, color: '#FBBF24' },
        { delay: 800, radius: 25, duration: 3600, size: 3.5, color: '#FDE68A' },
    ];

const Firefly = memo(function Firefly({ delay, radius, duration, size, color }: FireflyConfig) {
    const progress = useSharedValue(0);
    const opacity = useSharedValue(0.3);

    useEffect(() => {
        progress.value = withDelay(delay, withRepeat(
            withTiming(360, { duration, easing: Easing.linear }), -1,
        ));
        opacity.value = withDelay(delay, withRepeat(
            withSequence(
                withTiming(1, { duration: 600 + delay * 0.3 }),
                withTiming(0.2, { duration: 800 + delay * 0.2 }),
            ), -1, true,
        ));
        return () => { cancelAnimation(progress); cancelAnimation(opacity); };
    }, []);

    // 静态样式：不变的属性只算一次
    const staticStyle = useMemo(() => ({
        position: 'absolute' as const,
        width: size + 4,
        height: size + 4,
        borderRadius: (size + 4) / 2,
        backgroundColor: color,
    }), [size, color]);

    // 动态样式：只返回每帧变化的 transform + opacity
    const animStyle = useAnimatedStyle(() => {
        'worklet';
        const rad = (progress.value * Math.PI) / 180;
        return {
            opacity: opacity.value * 0.7,
            transform: [
                { translateX: Math.cos(rad) * radius },
                { translateY: Math.sin(rad) * radius * 0.6 },
                { scale: 0.5 + opacity.value * 0.5 },
            ],
        };
    });

    return <Animated.View style={[staticStyle, animStyle]} pointerEvents="none" />;
});

/** 萤火虫特效容器：绝对定位铺满父级，不影响布局 */
export default memo(function Fireflies({ configs = DEFAULT_CONFIGS }: FirefliesProps) {
    return (
        <View style={styles.container} pointerEvents="none">
            {configs.map((cfg, i) => <Firefly key={i} {...cfg} />)}
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
