import React, { memo } from 'react';
import { Image, Text, View } from 'react-native';
import { PressableFeedback } from 'heroui-native'; // HeroUI 按压反馈组件

import { openChannel, openGame } from '@/shared/consts/navigation'; // 路由跳转：进入频道 / 游戏平台

import type { DialogRowProps } from '@/shared/types/dialog'; // 会话行 props 类型
import { resolveChatAvatarSource } from '@/shared/utility/xasset/resolve_chat_avatar_source';

/** 会话行 — 类 Telegram 聊天列表风格，支持频道/群组/私聊，纯 UI，零 Hook */
export default memo(function DialogRow({ dialog, primaryColor, textColor, textSecondaryColor, timeText, lastMsgPreview }: DialogRowProps) {
    const iconSource = resolveChatAvatarSource(dialog.icon);
    const handlePress = () => {
        // 频道和群组都走 openChannel，私聊后续扩展
        if (dialog.peerType === 1 || dialog.peerType === 2) {
            openChannel(dialog.peerId);
        }
    };

    return (
        <PressableFeedback className="flex-row items-center px-4 py-3" onPress={handlePress}>
            {/* 头像 */}
            <PressableFeedback
                isDisabled={!dialog.ns}
                onPress={(e) => {
                    if (dialog.ns) {
                        e.stopPropagation();
                        openGame(dialog.ns);
                    }
                }}>
                {iconSource ? (
                    <Image source={iconSource} className="w-12 h-12 rounded-full" fadeDuration={0} />
                ) : (
                    <View className="w-12 h-12 rounded-full items-center justify-center" style={{ backgroundColor: primaryColor + '20' }}>
                        <Text className="text-base leading-6 font-bold" style={{ color: primaryColor }}>{(dialog.name || '?').charAt(0).toUpperCase()}</Text>
                    </View>
                )}
            </PressableFeedback>

            {/* 中间内容区 */}
            <View className="flex-1 ml-3">
                {/* 上行：名称 + 时间 */}
                <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center flex-1 mr-2">
                        <Text className="text-base leading-6 font-semibold flex-1" style={{ color: textColor }} numberOfLines={1}>{dialog.name}</Text>
                    </View>
                    {!!timeText && <Text className="text-[11px] leading-4" style={{ color: textSecondaryColor }}>{timeText}</Text>}
                </View>

                {/* 下行：最后消息预览 + 未读数 */}
                <View className="flex-row items-center justify-between mt-0.5">
                    <Text className="text-xs leading-4 flex-1 mr-2" style={{ color: textSecondaryColor }} numberOfLines={1}>
                        {lastMsgPreview || dialog.description || ''}
                    </Text>
                    {dialog.unreadCount > 0 && (
                        <View className="min-w-5 h-5 rounded-full items-center justify-center px-1" style={{ backgroundColor: dialog.muted ? textSecondaryColor : primaryColor }}>
                            <Text className="text-[11px] leading-4 font-bold text-white">{dialog.unreadCount > 99 ? '99+' : dialog.unreadCount}</Text>
                        </View>
                    )}
                </View>
            </View>
        </PressableFeedback>
    );
});
