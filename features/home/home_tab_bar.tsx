import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { SPRING_INDICATOR } from '@/shared/styles/animation'; // 统一弹簧动画配置
import { hapticLight } from '@/shared/utility/xhaptic'; // 触觉反馈
import React, { memo, useCallback, useEffect, useRef } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'; // 动画

import type { LayoutChangeEvent } from 'react-native';

export type HomeTab = 'chats' | 'explore';

interface TabItem {
    key: HomeTab;
    labelKey: 'allChats' | 'explore';
}

/** 后续新增 Tab 只需在此追加 */
const TABS: TabItem[] = [
    { key: 'chats', labelKey: 'allChats' },
    { key: 'explore', labelKey: 'explore' },
];

/** TikTok 风格首页 Tab 切换条 — 横向滚动 + 滑动下划线指示器 */
export default memo(function HomeTabBar({ activeTab, onTabChange }: { activeTab: HomeTab; onTabChange: (tab: HomeTab) => void }) {
    const { t } = useLanguage();

    const layoutMap = useRef<Record<string, { x: number; width: number }>>({});
    const indicatorX = useSharedValue(0);
    const indicatorW = useSharedValue(0);
    const initialized = useRef(false);

    const handleLayout = useCallback((key: string, e: LayoutChangeEvent) => {
        const { x, width } = e.nativeEvent.layout;
        layoutMap.current[key] = { x, width };
        if (key === activeTab) {
            if (!initialized.current) {
                indicatorX.value = x;
                indicatorW.value = width;
                initialized.current = true;
            } else {
                indicatorX.value = withSpring(x, SPRING_INDICATOR);
                indicatorW.value = withSpring(width, SPRING_INDICATOR);
            }
        }
    }, [activeTab]);

    // activeTab 被外部改变时（另一个实例触发切换），同步指示条位置
    useEffect(() => {
        const layout = layoutMap.current[activeTab];
        if (layout && initialized.current) {
            indicatorX.value = withSpring(layout.x, SPRING_INDICATOR);
            indicatorW.value = withSpring(layout.width, SPRING_INDICATOR);
        }
    }, [activeTab]);

    const handlePress = (tab: HomeTab) => {
        hapticLight();
        onTabChange(tab);
        const layout = layoutMap.current[tab];
        if (layout) {
            indicatorX.value = withSpring(layout.x, SPRING_INDICATOR);
            indicatorW.value = withSpring(layout.width, SPRING_INDICATOR);
        }
    };

    const indicatorStyle = useAnimatedStyle(() => ({
        position: 'absolute' as const,
        bottom: 0,
        left: indicatorX.value,
        width: indicatorW.value,
        height: 3,
        borderRadius: 1.5,
    }));

    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="items-center">
            <View className="flex-row items-center">
                {TABS.map((tab) => (
                    <TabLabel
                        key={tab.key}
                        label={(t.home as Record<string, string>)[tab.labelKey]}
                        active={activeTab === tab.key}
                        onPress={() => handlePress(tab.key)}
                        onLayout={(e) => handleLayout(tab.key, e)}
                    />
                ))}
                <Animated.View style={indicatorStyle} className="bg-foreground" />
            </View>
        </ScrollView>
    );
});

const TIMING = { duration: 200 };

/** 单个 Tab 文字 — 选中时放大 + 全透明度，未选中缩小 + 半透明 */
const TabLabel = memo(function TabLabel({ label, active, onPress, onLayout }: {
    label: string; active: boolean; onPress: () => void; onLayout: (e: LayoutChangeEvent) => void;
}) {
    const scale = useSharedValue(active ? 1 : 0.92);
    const opacity = useSharedValue(active ? 1 : 0.45);

    useEffect(() => {
        scale.value = withTiming(active ? 1 : 0.92, TIMING);
        opacity.value = withTiming(active ? 1 : 0.45, TIMING);
    }, [active]);

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    return (
        <Pressable onPress={onPress} onLayout={onLayout} className="px-2.5 pb-1.5">
            <Animated.Text style={animStyle} className={`text-[17px] text-foreground ${active ? 'font-extrabold' : 'font-medium'}`}>
                {label}
            </Animated.Text>
        </Pressable>
    );
});
