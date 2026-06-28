import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { PressableFeedback } from 'heroui-native';
import React, { memo } from 'react';
import { Text, View } from 'react-native';

import { useTheme } from '@/shared/hooks/use_theme';

interface ChannelListEmptyProps {
    error: string | null;
    onRetry: () => void;
    emptyText: string;
    emptyHint?: string;
    retryText: string;
}

export default memo(function ChannelListEmpty({ error, onRetry, emptyText, emptyHint, retryText }: ChannelListEmptyProps) {
    const { colors } = useTheme();

    if (error) {
        return (
            <View className="items-center justify-center py-20 gap-3">
                <Text className="text-sm leading-5" style={{ color: colors.textSecondary }}>{error}</Text>
                <PressableFeedback onPress={onRetry} className="border rounded-full px-5 py-2.5" style={{ borderColor: colors.primary }}>
                    <Text className="text-sm font-semibold" style={{ color: colors.primary }}>{retryText}</Text>
                </PressableFeedback>
            </View>
        );
    }

    return (
        <View className="items-center justify-center py-24">
            <View className="w-20 h-20 rounded-full items-center justify-center mb-5" style={{ backgroundColor: colors.primary + '10' }}>
                <MaterialCommunityIcons name="chat-outline" size={36} color={colors.primary + '60'} />
            </View>
            <Text className="text-base font-medium mb-1.5" style={{ color: colors.textSecondary }}>{emptyText}</Text>
            {emptyHint ? <Text className="text-xs" style={{ color: colors.textSecondary + '80' }}>{emptyHint}</Text> : null}
        </View>
    );
});
