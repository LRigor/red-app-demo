import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Avatar } from 'heroui-native';
import React, { memo } from 'react';
import { Text, TouchableOpacity } from 'react-native';

import { useTheme } from '@/shared/hooks/use_theme';

export default memo(function PlatformTab({ name, icon, active, onPress }: {
    name: string;
    icon: string;
    active: boolean;
    onPress: () => void;
}) {
    const { colors } = useTheme();
    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={onPress}
            className="flex-row items-center px-4 py-2 rounded-full"
            style={{ backgroundColor: active ? colors.primary : colors.card }}>
            {icon ? (
                <Avatar alt={name} style={{ width: 20, height: 20, backgroundColor: 'transparent', marginRight: 6 }}>
                    <Avatar.Image source={{ uri: encodeURI(icon) }} />
                </Avatar>
            ) : (
                <MaterialCommunityIcons name="gamepad-variant" size={16} color={active ? '#fff' : colors.textSecondary} style={{ marginRight: 6 }} />
            )}
            <Text className="text-sm font-medium" style={{ color: active ? '#fff' : colors.text }}>{name}</Text>
        </TouchableOpacity>
    );
});
