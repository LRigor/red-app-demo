import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { PressableFeedback } from 'heroui-native';
import React from 'react';

import { useTheme } from '@/shared/hooks/use_theme';
import { hapticLight } from '@/shared/utility/xhaptic';

/** 资料子路由 Stack 顶栏左侧返回：圆底 + arrow-left，与钱包页等自绘顶栏一致 */
export function ProfileStackBackButton() {
    const { colors } = useTheme();
    return (
        <PressableFeedback
            className="w-9 h-9 rounded-full items-center justify-center bg-card"
            onPress={() => {
                hapticLight();
                router.back();
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{ marginLeft: 4 }}
        >
            <MaterialCommunityIcons name="arrow-left" size={22} color={colors.text} />
        </PressableFeedback>
    );
}
