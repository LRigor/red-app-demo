import React, { memo, useMemo } from 'react';
import { Text, View } from 'react-native';

import LazyImage from '@/shared/ui/lazy_image';
import { fmtHM } from '@/shared/utility/xtime/format';
import { resolveChatAvatarSource } from '@/shared/utility/xasset/resolve_chat_avatar_source';

import type { ThemeColors } from '@/shared/styles/colors';
import type { ChatMessage } from '@/shared/types/channel';

/** 将用户名 hash 到颜色池中的某个颜色 */
function pickColorByName(name: string, pool: readonly string[]): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return pool[Math.abs(h) % pool.length];
}

const NAME_COLORS = [
  '#D05C5C', '#C37538', '#8B6DB0', '#51A135',
  '#429E9E', '#3A84B8', '#C94F8A', '#B88C2E',
] as const;

interface Props {
  message: ChatMessage;
  colors: ThemeColors;
}

export default memo(function MessageBubble({ message, colors }: Props) {
  const { text, from, ts, avatar } = message;
  const avatarSource = resolveChatAvatarSource(avatar);
  const color = useMemo(() => pickColorByName(from, AVATAR_COLORS), [from]);
  const nColor = useMemo(() => pickColorByName(from, NAME_COLORS), [from]);
  const initial = from.charAt(0).toUpperCase();

  return (
    <View className="flex-row items-start px-3.5 py-1.5">
      {avatarSource ? (
        <LazyImage
          source={avatarSource}
          className="w-9 h-9 rounded-full mr-2.5 mt-px"
          style={{ backgroundColor: color }}
          fadeDuration={0}
        />
      ) : avatar ? (
        <LazyImage
          source={{ uri: avatar }}
          className="w-9 h-9 rounded-full mr-2.5 mt-px"
          style={{ backgroundColor: color }}
          fadeDuration={0}
        />
      ) : (
        <View
          className="w-9 h-9 rounded-full items-center justify-center mr-2.5 mt-px"
          style={{ backgroundColor: color }}
        >
          <Text className="text-white text-base font-semibold">{initial}</Text>
        </View>
      )}
      <View className="flex-1">
        <View className="flex-row items-baseline justify-between">
          <Text className="text-sm font-bold flex-1 mr-2" style={{ color: nColor }} numberOfLines={1}>{from}</Text>
          <Text className="text-xs text-muted">{fmtHM(ts)}</Text>
        </View>
        <Text className="text-[15px] leading-[21px] mt-px" style={{ color: colors.text }}>{text}</Text>
      </View>
    </View>
  );
});

/** 头像颜色池（根据用户名 hash 分配） */
const AVATAR_COLORS = [
  '#E17076', '#EDA86C', '#A695E7', '#7BC862',
  '#6EC9CB', '#65AADD', '#EE7AAE', '#E4AE4F',
];
