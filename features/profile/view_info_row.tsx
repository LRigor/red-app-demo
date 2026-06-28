import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { PressableFeedback } from 'heroui-native';
import React, { memo } from 'react';
import { Text, View } from 'react-native';

import { useTheme } from '@/shared/hooks/use_theme';

/** 信息行（图标 + 值 + 标签 + 可选复制按钮） */
export const InfoRow = memo(function InfoRow({ icon, value, label, copyable, onCopy }: {
    icon: string;
    value: string;
    label: string;
    copyable?: boolean;
    onCopy?: (v: string) => void;
}) {
    const { colors } = useTheme();
    return (
        <View className="flex-row items-center px-4 py-3">
            <MaterialCommunityIcons name={icon as any} size={20} color={colors.primary} style={{ marginRight: 14 }} />
            <View className="flex-1">
                <Text className="text-[15px] leading-5 text-foreground" selectable>{value}</Text>
                <Text className="text-xs leading-4 text-muted mt-0.5">{label}</Text>
            </View>
            {copyable && value && onCopy ? (
                <PressableFeedback onPress={() => onCopy(value)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <MaterialCommunityIcons name="content-copy" size={16} color={colors.textSecondary} />
                </PressableFeedback>
            ) : null}
        </View>
    );
});

/** 信息行 — 可点击跳转 + 可复制（用户名等已设置但可修改的场景） */
export const InfoRowTappable = memo(function InfoRowTappable({ icon, value, label, copyable, onCopy, onPress }: {
    icon: string;
    value: string;
    label: string;
    copyable?: boolean;
    onCopy?: (v: string) => void;
    onPress: () => void;
}) {
    const { colors } = useTheme();
    return (
        <PressableFeedback onPress={onPress}>
            <View className="flex-row items-center px-4 py-3">
                <MaterialCommunityIcons name={icon as any} size={20} color={colors.primary} style={{ marginRight: 14 }} />
                <View className="flex-1">
                    <Text className="text-[15px] leading-5 text-foreground">{value}</Text>
                    <Text className="text-xs leading-4 text-muted mt-0.5">{label}</Text>
                </View>
                {copyable && value && onCopy ? (
                    <PressableFeedback onPress={(e: any) => { e?.stopPropagation?.(); onCopy(value); }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <MaterialCommunityIcons name="content-copy" size={16} color={colors.textSecondary} />
                    </PressableFeedback>
                ) : null}
            </View>
        </PressableFeedback>
    );
});

/** 信息行 — 带操作按钮（去绑定 / 去设置） */
export const InfoRowAction = memo(function InfoRowAction({ icon, label, actionText, onAction }: {
    icon: string;
    label: string;
    actionText: string;
    onAction: () => void;
}) {
    const { colors } = useTheme();
    return (
        <PressableFeedback onPress={onAction}>
            <View className="flex-row items-center px-4 py-3">
                <MaterialCommunityIcons name={icon as any} size={20} color={colors.textSecondary} style={{ marginRight: 14 }} />
                <View className="flex-1">
                    <Text className="text-[15px] leading-5 text-muted">{label}</Text>
                </View>
                <Text className="text-xs text-primary mr-1">{actionText}</Text>
                <MaterialCommunityIcons name="chevron-right" size={18} color={colors.textSecondary} />
            </View>
        </PressableFeedback>
    );
});
