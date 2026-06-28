import React, { memo, useCallback, useMemo } from 'react';
import { useImmer } from 'use-immer';
import { Pressable, Text, View } from 'react-native';

import EmojiReactions from '@/shared/ui/emoji_reactions';
import { switchReaction } from '@/service/api/api_channel';
import { darkColors, type ThemeColors } from '@/shared/styles/colors';
import { hapticMedium } from '@/shared/utility/xhaptic';

import { fmtHM } from '@/shared/utility/xtime/format';

import type { ChatMessage } from '@/shared/types/channel';
import type { EmojiReactionsToggleParams } from '@/shared/types/emoji_reactions';

function formatViews(n: number): string {
  if (n >= 10000) return (n / 10000).toFixed(1) + '万';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}

interface Props {
  message: ChatMessage;
  colors: ThemeColors;
  channelId?: number;
}

export default memo(function ChannelPost({ message, colors, channelId }: Props) {
  const { text, ts, views, reactions } = message;
  const isDark = colors.background === darkColors.background;
  const [emojiPickerVisible, setEmojiPickerVisible] = useImmer(false);

  const bubbleBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.75)';

  const handleLongPress = useCallback(() => {
    hapticMedium();
    setEmojiPickerVisible(true);
  }, [setEmojiPickerVisible]);

  const msgId = message.id;
  const handleToggleRequest = useCallback(
    async ({ emoji, willActivate, prevActive }: EmojiReactionsToggleParams) => {
      if (!channelId || !msgId) return [];
      return switchReaction(channelId, msgId, emoji, willActivate, prevActive ?? undefined);
    },
    [channelId, msgId],
  );

  const picker = useMemo(() => ({
    visible: emojiPickerVisible,
    closeIconColor: colors.textSecondary,
    onVisibleChange: setEmojiPickerVisible,
  }), [emojiPickerVisible, colors.textSecondary, setEmojiPickerVisible]);

  const chipBg = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)';

  const inner = (
    <>
      <Text className="text-[15px] leading-[21px]" style={{ color: colors.text }}>{text}</Text>
      {channelId && message.id ? (
        <View className="flex-row flex-wrap gap-1 mt-1.5">
          <EmojiReactions
            actionKey={message.id}
            items={reactions}
            colors={colors}
            isDark={isDark}
            chipBg={chipBg}
            countColor={colors.textSecondary}
            picker={picker}
            onToggleRequest={handleToggleRequest}
          />
        </View>
      ) : reactions && reactions.length > 0 ? (
        <View className="flex-row flex-wrap gap-1 mt-1.5">
          {reactions.map((r) => (
            <View
              key={r.emoji}
              className="flex-row items-center px-1.5 py-0.5 rounded-lg gap-0.5"
              style={{ backgroundColor: chipBg }}>
              <Text className="text-sm">{r.emoji}</Text>
              <Text className="text-[11px] font-semibold" style={{ color: colors.textSecondary }}>{r.count}</Text>
            </View>
          ))}
        </View>
      ) : null}
      <View className="flex-row items-center justify-end mt-1 gap-2">
        <Text className="text-[11px]" style={{ color: colors.textSecondary }}>👁 {formatViews(views ?? 0)}</Text>
        <Text className="text-[11px]" style={{ color: colors.textSecondary }}>{fmtHM(ts)}</Text>
      </View>
    </>
  );

  return (
    <Pressable
      className="self-start min-w-[70%] max-w-[80%] ml-2.5 my-0.5"
      onLongPress={handleLongPress}
      delayLongPress={300}
      onPress={emojiPickerVisible ? () => setEmojiPickerVisible(false) : undefined}
    >
      <View
        className="rounded-[14px] rounded-bl-[4px] overflow-hidden"
        style={{ backgroundColor: bubbleBg }}
      >
        <View className="px-3 pt-2 pb-1.5">{inner}</View>
      </View>
    </Pressable>
  );
});
