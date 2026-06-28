/**
 * 教学图片全屏查看器（支持缩放）：
 * - 双指捏合缩放（pinch-to-zoom）
 * - 双击放大 / 还原
 * - 宽度铺满屏宽，超长图可上下滚动（未缩放时由 ScrollView 处理；缩放时禁用 ScrollView 由双指 pan 平移）
 * - 点击关闭按钮或单击背景关闭（仅未缩放时）
 *
 * Web 兼容：react-native-gesture-handler 在 web 上会拦截 wheel/touch 导致 ScrollView 滚不动，
 * 故 Web 平台不挂手势层，只保留 ScrollView + 关闭按钮（缩放交给浏览器原生 Ctrl+滚轮 / trackpad pinch）。
 */
import React, { memo, useCallback, useEffect, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IS_WEB } from '@/shared/consts/platform';

interface TutorialImageViewerProps {
    visible: boolean;
    uri: string;
    naturalW?: number | null;
    naturalH?: number | null;
    closeA11yLabel: string;
    onClose: () => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;
// 是否处于「已缩放」状态的阈值；超过此值视为放大态，ScrollView 让位给 pan 手势平移
const ZOOMED_THRESHOLD = 1.05;

const TutorialImageViewer = memo(function TutorialImageViewer({
    visible, uri, naturalW, naturalH, closeA11yLabel, onClose,
}: TutorialImageViewerProps) {
    const { width: winW, height: winH } = useWindowDimensions();
    const insets = useSafeAreaInsets();

    const [size, setSize] = useState<{ w: number; h: number } | null>(
        naturalW && naturalH ? { w: naturalW, h: naturalH } : null,
    );
    // 是否处于放大态；用于决定 ScrollView.scrollEnabled。SharedValue 在渲染期读不到最新值，必须 mirror 到 React state
    const [isZoomed, setIsZoomed] = useState(false);

    useEffect(() => {
        setSize(naturalW && naturalH ? { w: naturalW, h: naturalH } : null);
    }, [uri, naturalW, naturalH]);

    useEffect(() => {
        if (!visible || size || !uri) return;
        let cancelled = false;
        Image.getSize(
            uri,
            (w, h) => { if (!cancelled && w > 0 && h > 0) setSize({ w, h }); },
            () => { },
        );
        return () => { cancelled = true; };
    }, [visible, size, uri]);

    const scale = useSharedValue(1);
    const savedScale = useSharedValue(1);
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const savedTranslateX = useSharedValue(0);
    const savedTranslateY = useSharedValue(0);

    const resetZoom = useCallback(() => {
        scale.value = withTiming(1, { duration: 200 });
        translateX.value = withTiming(0, { duration: 200 });
        translateY.value = withTiming(0, { duration: 200 });
        savedScale.value = 1;
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
        setIsZoomed(false);
    }, [scale, savedScale, translateX, translateY, savedTranslateX, savedTranslateY]);

    useEffect(() => { if (!visible) resetZoom(); }, [visible, resetZoom]);

    const pinchGesture = Gesture.Pinch()
        .onStart(() => { savedScale.value = scale.value; })
        .onUpdate((e) => {
            const newScale = savedScale.value * e.scale;
            scale.value = Math.min(Math.max(newScale, MIN_SCALE * 0.5), MAX_SCALE);
        })
        .onEnd(() => {
            if (scale.value < MIN_SCALE) {
                scale.value = withTiming(MIN_SCALE, { duration: 200 });
                translateX.value = withTiming(0, { duration: 200 });
                translateY.value = withTiming(0, { duration: 200 });
                savedScale.value = MIN_SCALE;
                savedTranslateX.value = 0;
                savedTranslateY.value = 0;
                runOnJS(setIsZoomed)(false);
            } else {
                savedScale.value = scale.value;
                runOnJS(setIsZoomed)(scale.value > ZOOMED_THRESHOLD);
            }
        });

    // 双指拖拽（仅放大态下平移图片；单指拖拽让位给 ScrollView 处理纵向滚动）
    const panGesture = Gesture.Pan()
        .minPointers(2)
        .onStart(() => {
            savedTranslateX.value = translateX.value;
            savedTranslateY.value = translateY.value;
        })
        .onUpdate((e) => {
            translateX.value = savedTranslateX.value + e.translationX;
            translateY.value = savedTranslateY.value + e.translationY;
        });

    const doubleTapGesture = Gesture.Tap()
        .numberOfTaps(2)
        .onEnd(() => {
            if (scale.value > ZOOMED_THRESHOLD) {
                scale.value = withTiming(1, { duration: 250 });
                translateX.value = withTiming(0, { duration: 250 });
                translateY.value = withTiming(0, { duration: 250 });
                savedScale.value = 1;
                savedTranslateX.value = 0;
                savedTranslateY.value = 0;
                runOnJS(setIsZoomed)(false);
            } else {
                scale.value = withTiming(DOUBLE_TAP_SCALE, { duration: 250 });
                savedScale.value = DOUBLE_TAP_SCALE;
                runOnJS(setIsZoomed)(true);
            }
        });

    // 单击关闭（仅在未缩放时生效）
    const singleTapGesture = Gesture.Tap()
        .numberOfTaps(1)
        .onEnd(() => {
            if (scale.value <= ZOOMED_THRESHOLD) runOnJS(onClose)();
        });

    const composed = Gesture.Simultaneous(pinchGesture, panGesture);
    const taps = Gesture.Exclusive(doubleTapGesture, singleTapGesture);
    const allGestures = Gesture.Race(composed, taps);

    const animStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
            { scale: scale.value },
        ],
    }));

    const imgW = winW;
    const imgH = size ? winW * (size.h / size.w) : winH;
    // 超长图（高度 > 屏幕）时顶部对齐 + 启用滚动；短图居中显示
    const isLongImage = imgH > winH;

    // 关闭按钮（Native 端复用，position:absolute 即可固定在 ScrollView 视口右上角）
    const closeBtn = (
        <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={closeA11yLabel}
            className="absolute right-3 w-10 h-10 rounded-full bg-black/50 items-center justify-center"
            style={{ top: insets.top + 8 }}
            hitSlop={8}
        >
            <Text className="text-white text-2xl leading-6">×</Text>
        </Pressable>
    );

    // Web 分支：放弃 RN Modal + ScrollView 组合（在 web 嵌套层级里取不到正确高度，
    // 浏览器 wheel 事件无法触发 ScrollView 滚动），直接渲染浏览器原生 div + overflow:auto，
    // 由浏览器接管滚动；缩放交给浏览器原生 Ctrl+滚轮 / trackpad pinch。
    if (IS_WEB) {
        if (!visible) return null;
        return (
            <WebTutorialViewer
                uri={uri}
                imgW={imgW}
                topInset={insets.top}
                closeA11yLabel={closeA11yLabel}
                onClose={onClose}
            />
        );
    }

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
            <GestureHandlerRootView style={{ flex: 1 }}>
                <View className="flex-1 bg-black">
                    <ScrollView
                        style={{ flex: 1 }}
                        contentContainerStyle={{
                            minHeight: winH,
                            justifyContent: isLongImage ? 'flex-start' : 'center',
                            alignItems: 'center',
                        }}
                        showsVerticalScrollIndicator={isLongImage && !isZoomed}
                        bounces={isLongImage && !isZoomed}
                        scrollEnabled={!isZoomed}
                    >
                        <GestureDetector gesture={allGestures}>
                            <Animated.View style={animStyle}>
                                <Image source={{ uri }} style={{ width: imgW, height: imgH }} resizeMode="contain" />
                            </Animated.View>
                        </GestureDetector>
                    </ScrollView>
                    {closeBtn}
                </View>
            </GestureHandlerRootView>
        </Modal>
    );
});

export default TutorialImageViewer;

/**
 * Web 专用全屏查看器 —— 绕开 react-native-web/Modal/ScrollView 包装层，
 * 直接渲染原生 div + img，由浏览器接管 wheel/touch 滚动。
 * 仅在 IS_WEB 分支被调用，Native 端不会执行到此组件。
 */
interface WebTutorialViewerProps {
    uri: string;
    imgW: number;
    topInset: number;
    closeA11yLabel: string;
    onClose: () => void;
}

function WebTutorialViewer({ uri, imgW, topInset, closeA11yLabel, onClose }: WebTutorialViewerProps) {
    return (
        // 原生 div 容器：position:fixed 占满视口，overflowY:auto 让浏览器接管滚动
        // 使用 React.createElement 形式书写 DOM 元素以便明确表达「这是 web DOM 而非 RN 组件」
        React.createElement(
            'div',
            {
                style: {
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: '#000',
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    zIndex: 9999,
                    WebkitOverflowScrolling: 'touch',
                },
            },
            React.createElement('img', {
                src: uri,
                // width 用屏幕宽，height: auto 让浏览器按原比例撑开 ——
                // 长图会自动溢出容器触发 overflow scroll，短图保持原比例显示在顶部
                style: { width: imgW, height: 'auto', display: 'block', margin: '0 auto' },
                alt: '',
            }),
            React.createElement(
                'button',
                {
                    onClick: onClose,
                    'aria-label': closeA11yLabel,
                    style: {
                        position: 'fixed',
                        top: topInset + 8,
                        right: 12,
                        width: 40,
                        height: 40,
                        borderRadius: 9999,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        color: '#fff',
                        fontSize: 24,
                        lineHeight: 1,
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 10000,
                    },
                },
                '×',
            ),
        )
    );
}
