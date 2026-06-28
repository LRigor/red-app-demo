import React, { memo } from 'react';
import { Image, Text, View } from 'react-native';
import { PressableFeedback } from 'heroui-native';

import { openChannel, openGame } from '@/shared/consts/navigation';
import { resolveChatAvatarSource } from '@/shared/utility/xasset/resolve_chat_avatar_source';
import { isImageIcon, resolveIconUrl } from '@/shared/utility/xmedia/icon_url';

import type { Channel, ChannelMsgItem } from '@/shared/types/channel';

interface ChannelRowProps {
    channel: Channel;
    /** WS 实时覆盖的最后消息（优先于 channel.lastMsg） */
    realtimeLastMsg?: ChannelMsgItem | null;
    onlineCount: number;
    onlineLabel: string;
    primaryColor: string;
    textColor: string;
    textSecondaryColor: string;
    /** 格式化后的消息时间文案（由父级预计算，避免行内调 Hook） */
    timeText: string;
    /** 最后消息预览文案（由父级预计算） */
    lastMsgPreview: string;
}

/** 频道行 — 类 Telegram 聊天列表风格，纯 UI，零 Hook */
export default memo(function ChannelRow({ channel, onlineCount, onlineLabel, primaryColor, textColor, textSecondaryColor, timeText, lastMsgPreview }: ChannelRowProps) {
    const iconSource = resolveChatAvatarSource(channel.icon);
    return (
        <PressableFeedback className="flex-row items-center px-4 py-3" onPress={() => openChannel(channel.id)}>
            {/* 头像 */}
            <PressableFeedback
                isDisabled={!channel.ns}
                onPress={(e) => {
                    if (channel.ns) {
                        e.stopPropagation();
                        openGame(channel.ns);
                    }
                }}>
                {iconSource ? (
                    <Image source={iconSource} className="w-12 h-12 rounded-full" fadeDuration={0} />
                ) : channel.icon && isImageIcon(channel.icon) ? (
                    <Image source={{ uri: resolveIconUrl(channel.icon) }} className="w-12 h-12 rounded-full" fadeDuration={0} />
                ) : (
                    <View className="w-12 h-12 rounded-full items-center justify-center" style={{ backgroundColor: primaryColor + '20' }}>
                        <Text className="text-base leading-6 font-bold" style={{ color: primaryColor }}>{channel.name.charAt(0).toUpperCase()}</Text>
                    </View>
                )}
            </PressableFeedback>

            {/* 中间内容区 */}
            <View className="flex-1 ml-3">
                {/* 上行：频道名 + 时间 */}
                <View className="flex-row items-center justify-between">
                    <Text className="text-base leading-6 font-semibold flex-1 mr-2" style={{ color: textColor }} numberOfLines={1}>{channel.name}</Text>
                    {!!timeText && <Text className="text-[11px] leading-4" style={{ color: textSecondaryColor }}>{timeText}</Text>}
                </View>

                {/* 下行：最后消息预览 + 在线人数 */}
                <View className="flex-row items-center justify-between mt-0.5">
                    <Text className="text-xs leading-4 flex-1 mr-2" style={{ color: textSecondaryColor }} numberOfLines={1}>
                        {lastMsgPreview || channel.description || channel.cfChannel}
                    </Text>
                    {onlineCount > 0 && (
                        <View className="flex-row items-center">
                            <View className="w-1.5 h-1.5 rounded-full mr-1 bg-green-400" />
                            <Text className="text-[11px] leading-4" style={{ color: textSecondaryColor }}>{onlineCount} {onlineLabel}</Text>
                        </View>
                    )}
                </View>
            </View>
        </PressableFeedback>
    );
});
