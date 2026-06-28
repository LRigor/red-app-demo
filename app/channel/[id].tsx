import { useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NAV_BAR_HEIGHT } from '@/shared/consts/tab';
import ChannelRoom from '@/features/channel/ctrl_channel_room';
import { useWsChannelList } from '@/shared/hooks/ws/ws_store';
import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';

/**
 * 薄壳路由页：ChannelRoom 内部已有分帧挂载 + 骨架屏，
 * 路由页只需等频道列表 ready 即可直接挂载，不再人为延迟。
 */
export default function ChannelRoomScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const insets = useSafeAreaInsets();
    const { t } = useLanguage();
    const { colors } = useTheme();
    const { channels: apiChannels, loading: channelsLoading } = useWsChannelList();

    const routeId = useMemo(() => {
        const raw = Array.isArray(id) ? id[0] : id;
        return raw == null ? undefined : Number(raw);
    }, [id]);
    const channel = apiChannels.find((ch) => ch.id === routeId);

    if (channelsLoading) {
        return (
            <View className="flex-1 bg-background">
                <View style={{ height: insets.top + NAV_BAR_HEIGHT }} />
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="small" color={colors.primary} />
                </View>
            </View>
        );
    }

    if (!channel) {
        return (
            <View className="flex-1 bg-background items-center justify-center">
                <Text className="text-sm text-muted">{t.redPacket.room.noPacket}</Text>
            </View>
        );
    }

    return <ChannelRoom channel={channel} topInset={insets.top} />;
}
