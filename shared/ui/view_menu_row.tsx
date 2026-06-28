import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React from 'react';
import { Text } from 'react-native';
import { PressableFeedback } from 'heroui-native';

import { useTheme } from '@/shared/hooks/use_theme'; // 主题：colors 对象包含所有主题色值
import { hapticLight } from '@/shared/utility/xhaptic'; // 按钮轻触震动

interface Props {
    icon: string;
    iconColor?: string;
    label: string;
    value?: string;
    onPress?: () => void;
}

export default function ProfileMenuRow({ icon, iconColor, label, value, onPress }: Props) {
    const { colors } = useTheme();

    const handlePress = () => { hapticLight(); onPress?.(); };

    return (
        <PressableFeedback
            style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 }}
            onPress={handlePress}>
            <MaterialCommunityIcons name={icon as any} size={20} color={iconColor ?? colors.textSecondary} />
            <Text style={{ fontSize: 16, lineHeight: 24, flex: 1, marginLeft: 12, color: colors.text }}>
                {label}
            </Text>
            {value ? (
                <Text style={{ fontSize: 14, lineHeight: 20, marginRight: 4, color: colors.textSecondary }}>
                    {value}
                </Text>
            ) : null}
            <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textSecondary} />
        </PressableFeedback>
    );
}
