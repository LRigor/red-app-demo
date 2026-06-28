import React from 'react'; // React 核心
import { Pressable, StyleSheet, View, Text } from 'react-native'; // RN 基础组件
import Animated from 'react-native-reanimated'; // Reanimated：UI 线程高性能动画

import { useTheme } from '@/shared/hooks/use_theme'; // 主题：isDark 判断深浅模式
import { MODAL_BACKDROP, modalCardStyle } from '@/shared/ui/apple/styles'; // AppleModal 样式常量与函数

import ModalButtons from '@/shared/ui/apple/modal/apple_modal_buttons'; // 弹框按钮布局组件

import type { OverlayProps } from '@/shared/ui/apple/types';

// ─── 深浅模式颜色 ───────────────────────────────────────

const THEME = {
    light: {
        cardBg: 'rgba(255,255,255,0.98)',
        title: '#000',
        body: '#666',
        divider: 'rgba(0,0,0,0.12)',
        btnDefault: '#007AFF',
        btnDestructive: '#FF3B30',
    },
    dark: {
        cardBg: 'rgba(44,44,46,0.98)',
        title: '#fff',
        body: 'rgba(255,255,255,0.6)',
        divider: 'rgba(255,255,255,0.15)',
        btnDefault: '#0A84FF',
        btnDestructive: '#FF453A',
    },
} as const;

// ─── 弹框渲染层（在此读取 isDark，确保主题实时响应）─────

export default function ModalOverlay({ config, backdropStyle, cardStyle, onBackdropPress, onButtonPress, dismiss }: OverlayProps) {
    const { isDark } = useTheme();
    const th = isDark ? THEME.dark : THEME.light;

    return (
        <View className="flex-1">
            <Pressable style={StyleSheet.absoluteFill} onPress={onBackdropPress}>
                <Animated.View style={[MODAL_BACKDROP, backdropStyle]} />
            </Pressable>

            <View className="absolute inset-0 justify-center items-center" pointerEvents="box-none">
                <Animated.View style={[modalCardStyle(th.cardBg), cardStyle]}>
                    {(config.title || config.body) && (
                        <View className="px-5 pt-[22px] pb-4 gap-1.5 items-center">
                            {!!config.title && <Text className="text-[17px] font-semibold text-center leading-[22px]" style={{ color: th.title }}>{config.title}</Text>}
                            {!!config.body && <Text className="text-[13px] text-center leading-[18px]" style={{ color: th.body }}>{config.body}</Text>}
                        </View>
                    )}
                    {config.content && (
                        <View className="px-5 pb-4">
                            {config.content(dismiss)}
                        </View>
                    )}
                    {config.buttons && config.buttons.length > 0 && (
                        <ModalButtons buttons={config.buttons} onPress={onButtonPress} dividerColor={th.divider} defaultColor={th.btnDefault} destructiveColor={th.btnDestructive} />
                    )}
                </Animated.View>
            </View>
        </View>
    );
}
