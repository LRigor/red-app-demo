import { openChannel } from '@/shared/consts/navigation';
import { PressableFeedback } from 'heroui-native';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';

import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';

type ChannelStatus = 'live' | 'upcoming' | 'ended';

const MOCK_FOLLOWED_CHANNELS = [
  {
    id: '2',
    logo: '🎲',
    name: 'suhu 礼包频道',
    status: 'live' as ChannelStatus,
    online: 876,
    unread: 3,
    color: '#FF6B00',
  },
  {
    id: '1',
    logo: '🎰',
    name: 'dan777 礼包频道',
    status: 'upcoming' as ChannelStatus,
    online: 1283,
    unread: 0,
    color: '#8B5CF6',
  },
];

export default function RedPacketPage() {
  const { t } = useLanguage();
  const { colors } = useTheme();

  const statusConfig: Record<ChannelStatus, { label: string; dotColor: string }> = {
    live: { label: t.redPacket.status.live, dotColor: '#4ADE80' },
    upcoming: { label: t.redPacket.status.upcoming, dotColor: '#FBBF24' },
    ended: { label: t.redPacket.status.ended, dotColor: '#9CA3AF' },
  };

  const handleGoExplore = () => {};

  if (MOCK_FOLLOWED_CHANNELS.length === 0) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, backgroundColor: colors.background }}>
        <View style={{ width: 80, height: 80, borderRadius: 9999, alignItems: 'center', justifyContent: 'center', marginBottom: 16, backgroundColor: colors.primary + '15' }}>
          <Text style={{ fontSize: 40 }}>🧧</Text>
        </View>
        <Text style={{ fontSize: 16, lineHeight: 24, fontWeight: '700', color: colors.text }}>
          {t.redPacket.noChannel}
        </Text>
        <Text style={{ fontSize: 14, lineHeight: 20, marginTop: 8, textAlign: 'center', color: colors.textSecondary }}>
          {t.redPacket.noChannelTip}
        </Text>
        <PressableFeedback
          onPress={handleGoExplore}
          style={{ marginTop: 24, backgroundColor: colors.primary, borderRadius: 20, paddingHorizontal: 24, paddingVertical: 12 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600' }}>{t.redPacket.goExplore}</Text>
        </PressableFeedback>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 12 }}>
        {MOCK_FOLLOWED_CHANNELS.map((channel) => {
          const cfg = statusConfig[channel.status];
          return (
            <PressableFeedback
              key={channel.id}
              style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 12, padding: 12, borderRadius: 12, backgroundColor: colors.card }}
              onPress={() => openChannel(channel.id)}>
              <View style={{ width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: channel.color + '20' }}>
                <Text style={{ fontSize: 24 }}>{channel.logo}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontSize: 16, lineHeight: 24, fontWeight: '600', color: colors.text }}>
                  {channel.name}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 9999, backgroundColor: cfg.dotColor }} />
                  <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>
                    {cfg.label}
                  </Text>
                  <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>
                    {channel.online} {t.explore.online}
                  </Text>
                </View>
              </View>
              {channel.unread > 0 && (
                <View style={{ backgroundColor: colors.primary, borderRadius: 10, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>{channel.unread}</Text>
                </View>
              )}
            </PressableFeedback>
          );
        })}
      </ScrollView>
    </View>
  );
}
