import { IS_IOS } from '@/shared/consts/platform';
import { BLUR_CONFIG } from '@/shared/styles/app';
import {
    BAR_RADIUS, BLUR_INTENSITY_IOS, BLUR_TINT_DARK, BLUR_TINT_LIGHT,
    HIGHLIGHT_LOCATIONS, barStyles, nativeBlurBg, webBlurStyle,
} from '@/shared/styles/tab_bar';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'; // 自定义 TabBar 的类型
import { BlurView } from 'expo-blur'; // 毛玻璃模糊效果
import { LinearGradient } from 'expo-linear-gradient'; // 线性渐变，用于圆柱体高光
import { useThemeColor } from 'heroui-native'; // 从 CSS 变量实时获取 accent 色
import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import TabButton from '@/features/tab_bar/tab_button';
import { blurActiveElementOnWeb } from '@/shared/consts/navigation';
import { useTheme } from '@/shared/hooks/use_theme';
import { THEME_KEY_ACCENT } from '@/shared/styles/colors';
import { hapticLight } from '@/shared/utility/xhaptic'; // 按钮轻触震动

/** 完全自定义的底部 Tab 栏，仿 Telegram 浮动圆角样式 */
export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const insets = useSafeAreaInsets();
    const { colors, isDark } = useTheme();
    const accent = useThemeColor(THEME_KEY_ACCENT); // 实时跟随主题风格变化
    const pillBg = accent + '1A';

    const { containerStyle, highlightColors } = barStyles(insets.bottom, isDark);

    return (
        <View style={containerStyle}>
            {/* 内层圆角裁剪：Android 需要把 overflow:'hidden' 和 elevation 分层，避免方形边框 */}
            <View className="flex-1 overflow-hidden" style={{ borderRadius: BAR_RADIUS }}>
                {/* 毛玻璃底层 */}
                <BlurView
                    intensity={IS_IOS ? BLUR_INTENSITY_IOS : BLUR_CONFIG.intensity}
                    experimentalBlurMethod={BLUR_CONFIG.blurMethod}
                    blurReductionFactor={BLUR_CONFIG.blurReductionFactor}
                    tint={isDark ? BLUR_TINT_DARK : BLUR_TINT_LIGHT}
                    className="absolute inset-0"
                    style={[{ backgroundColor: nativeBlurBg(isDark) }, webBlurStyle(isDark)]}
                />
                {/* 圆柱体高光渐变层 */}
                <LinearGradient
                    colors={highlightColors as any}
                    locations={HIGHLIGHT_LOCATIONS as any}
                    className="absolute inset-0"
                />
                {/* Tab 按钮层 */}
                <View className="flex-1 flex-row items-center">
                    {state.routes.map((route, index) => {
                        const options = descriptors[route.key].options;
                        const focused = state.index === index;
                        const handlePress = () => {
                            hapticLight();
                            blurActiveElementOnWeb();
                            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
                        };
                        return (
                            <TabButton
                                key={route.key}
                                routeName={route.name}
                                routeKey={route.key}
                                title={options.title ?? route.name}
                                focused={focused}
                                accent={accent}
                                pillBg={pillBg}
                                iconColor={focused ? accent : colors.icon}
                                showBadge={false}
                                onPress={handlePress}
                            />
                        );
                    })}
                </View>
            </View>
        </View>
    );
}
