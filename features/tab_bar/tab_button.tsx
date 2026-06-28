import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // Material Design 图标库
import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { TAB_ICONS } from '@/shared/consts/tab';
import { ICON_SIZE, PILL_H, PILL_W } from '@/shared/styles/tab_bar';

interface TabButtonProps {
    routeName: string;
    routeKey: string;
    title: string;
    focused: boolean;
    accent: string;
    pillBg: string;
    iconColor: string;
    showBadge: boolean;
    onPress: () => void;
}

export default memo(({ routeName, title, focused, pillBg, iconColor, showBadge, onPress }: TabButtonProps) => {
    const icons = TAB_ICONS[routeName];
    return (
        <Pressable onPress={onPress} className="flex-1 items-center justify-center h-full">
            <View className="items-center justify-center" style={{ width: PILL_W, height: PILL_H }}>
                <View className="items-center justify-center overflow-hidden" style={{ width: PILL_W, height: PILL_H, borderRadius: PILL_H / 2, backgroundColor: focused ? pillBg : 'transparent' }}>
                    <MaterialCommunityIcons name={focused ? icons.filled : icons.outline} size={ICON_SIZE} color={iconColor} />
                </View>
                {showBadge && <View className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-red-500" />}
            </View>
            <Text className="text-[11px] font-semibold mt-px" style={{ color: iconColor }}>{title}</Text>
        </Pressable>
    );
});
