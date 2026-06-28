import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { memo } from 'react';
import { Text, TouchableOpacity } from 'react-native';

import { useTheme } from '@/shared/hooks/use_theme';

export default memo(function ActionButton({ icon, label, onPress }: {
    icon: string;
    label: string;
    onPress: () => void;
}) {
    const { colors } = useTheme();
    return (
        <TouchableOpacity activeOpacity={0.7} onPress={onPress} className="flex-1 items-center py-3 rounded-xl bg-card">
            <MaterialCommunityIcons name={icon as any} size={22} color={colors.primary} />
            <Text className="mt-1 text-xs text-foreground">{label}</Text>
        </TouchableOpacity>
    );
});
