import React from 'react';
import { Image, Linking, Text, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Avatar, PressableFeedback } from 'heroui-native';

import { useTheme } from '@/shared/hooks/use_theme';
import type { HotGame } from '@/shared/types/game';

interface HotGameListProps {
  games: HotGame[];
}

export default function HotGameList({ games }: HotGameListProps) {
  const { colors } = useTheme();

  if (!games || games.length === 0) return null;

  return (
    <View className="px-4 py-3 gap-3">
      {games.map((game) => (
        <PressableFeedback key={game.name} onPress={() => Linking.openURL(game.link)} className="rounded-2xl overflow-hidden bg-card">
          {/* Banner */}
          <Image source={{ uri: game.image }} style={{ width: '100%', height: 120 }} resizeMode="cover" />
          {/* 信息 */}
          <View className="flex-row items-center p-3">
            <Avatar alt={game.name} style={{ width: 40, height: 40, backgroundColor: 'transparent' }}>
              <Avatar.Image source={{ uri: game.icon }} />
            </Avatar>
            <View className="flex-1 ml-3">
              <Text className="text-sm font-bold text-foreground" numberOfLines={1}>{game.name}</Text>
              {!!game.desc && <Text className="text-xs text-muted mt-0.5" numberOfLines={1}>{game.desc}</Text>}
            </View>
            <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textSecondary} />
          </View>
        </PressableFeedback>
      ))}
    </View>
  );
}
