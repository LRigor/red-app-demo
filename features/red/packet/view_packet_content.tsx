import { LinearGradient } from 'expo-linear-gradient';
import React, { memo } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';

import { SCREEN_WIDTH } from '@/shared/consts/platform';
import { RED_PACKET_CARD_CAROUSEL_ITEM_WIDTH } from './consts';
import EmojiReactions from '@/shared/ui/emoji_reactions';
import LazyImage from '@/shared/ui/lazy_image';
import { fmtHM } from '@/shared/utility/xtime/format';

import RedPacketConfigButtons from './view_config_buttons';
import { RankPreview } from './view_rank';
import { SkinTierBadge } from './view_skin_effects';
import { CanvasSkinHeaderIcon, CanvasStatusIcon } from '@/features/test/red_packet_icon_compare';
import { MOCK_CHAT_IMAGE_URIS } from '@/shared/consts/mock_chat_assets';

import type { RedPacketCardContentProps, RedPacketSkin, SkinColors } from './types';

const RED_PACKET_IMAGE_LAZY_DELAY_MS = Platform.OS === 'android' ? 800 : 200;

function RedPacketImages(props: { skin: RedPacketSkin; sc: SkinColors; images: string[] | undefined }) {
    const { skin, sc, images } = props;
    const displayImages = images && images.length > 0 ? images : MOCK_CHAT_IMAGE_URIS;
    if (displayImages.length === 0) return null;

    if (skin.multiImage && displayImages.length > 1) {
        return (
            <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                style={{ height: skin.imageHeight }}
            >
                {displayImages.map((uri, i) => (
                    <LazyImage
                        key={`${uri}-${i}`}
                        source={{ uri }}
                        className="rounded-[5px]"
                        style={{ width: RED_PACKET_CARD_CAROUSEL_ITEM_WIDTH, height: skin.imageHeight }}
                        resizeMode="cover"
                        fadeDuration={0}
                        delayMs={RED_PACKET_IMAGE_LAZY_DELAY_MS}
                    />
                ))}
            </ScrollView>
        );
    }

    return (
        <View>
            <LazyImage
                source={{ uri: displayImages[0] }}
                className={`w-full ${skin.showImageGradient ? '' : 'rounded-[5px]'}`}
                style={{ height: skin.imageHeight }}
                resizeMode="cover"
                fadeDuration={0}
                delayMs={RED_PACKET_IMAGE_LAZY_DELAY_MS}
            />
            {skin.showImageGradient && (
                <LinearGradient
                    colors={['transparent', sc.imageGradient]}
                    className="absolute bottom-0 left-0 right-0 h-10"
                />
            )}
        </View>
    );
}

export default memo(function RedPacketCardContent(props: RedPacketCardContentProps) {
    const { chrome, packet, picker, events } = props;
    const hasDescription = packet.data.description !== undefined && packet.data.description !== null && packet.data.description !== '';

    const reactionPicker = React.useMemo(
        () => ({
            visible: picker.emojiPickerVisible,
            anchorY: picker.emojiPickerY,
            centerX: chrome.skin.emojiPickerCentered ? SCREEN_WIDTH * 0.4 + 10 : undefined,
            centered: chrome.skin.emojiPickerCentered,
            closeIconColor: chrome.colors.textSecondary,
            onVisibleChange: events.onPickerVisibleChange,
        }),
        [
            picker.emojiPickerVisible,
            picker.emojiPickerY,
            chrome.skin.emojiPickerCentered,
            chrome.colors.textSecondary,
            events.onPickerVisibleChange,
        ],
    );

    return (
        <>
            <RedPacketImages skin={chrome.skin} sc={chrome.sc} images={packet.images} />

            {/* 标题 + 描述 + 剩余 */}
            <View className={chrome.skin.contentTopClass}>
                {chrome.skin.showHeaderEmoji ? (
                    <View className="flex-row items-center mb-2.5">
                        <View className="mr-2.5 w-[36] h-[36] items-center justify-center">
                            {chrome.skin.tier >= 2
                                ? <CanvasSkinHeaderIcon tier={chrome.skin.tier} size={36} />
                                : <Text className="text-[32px]">{chrome.skin.headerEmoji}</Text>}
                        </View>
                        <View className="flex-1">
                            <Text className="text-base font-bold" style={{ color: chrome.sc.text }}>
                                {packet.isLive ? chrome.resolveField(packet.data.title) : chrome.room.ended}
                            </Text>
                        </View>
                        <View className="items-end gap-1">
                            <View className="flex-row items-center">
                                {chrome.skin.liveIndicatorInHeader && packet.isLive && (
                                    <View
                                        className="w-2.5 h-2.5 rounded-full"
                                        style={{ backgroundColor: chrome.sc.liveIndicator }}
                                    />
                                )}
                                <SkinTierBadge tier={chrome.skin.tier} sc={chrome.sc} label={chrome.tierLabel} />
                            </View>
                            {chrome.skin.showRedId && (
                                <Text className="text-[11px] font-medium" style={{ color: chrome.sc.redId }}>
                                    #{packet.data.red_id}
                                </Text>
                            )}
                        </View>
                    </View>
                ) : (
                    <View className="flex-row items-start">
                        <Text className="text-[13px] flex-1 leading-4" style={{ color: chrome.sc.text }}>
                            {packet.isLive ? chrome.resolveField(packet.data.title) : chrome.room.ended}
                        </Text>
                    </View>
                )}

                {chrome.skin.showDescription && hasDescription && (
                    <Text className="text-[13px] font-bold leading-4" style={{ color: chrome.sc.text }}>
                        {chrome.resolveField(packet.data.description)}
                    </Text>
                )}

                <View className="flex-row items-center">
                    <View style={{ width: 18, height: 18, marginRight: 2, alignItems: 'center', justifyContent: 'center', overflow: 'visible' }}>
                        <View style={{ transform: [{ scale: 0.65 }] }}>
                            <CanvasStatusIcon isLive={packet.isLive} size={36} />
                        </View>
                    </View>
                    <Text className="text-[13px]" style={{ color: chrome.sc.remainLabel }}>
                        {chrome.room.remainLabel}
                    </Text>
                    <Text
                        className="text-[13px] ml-1 font-bold"
                        style={{ color: packet.isLive ? chrome.sc.remainLive : chrome.sc.remainEnded }}
                    >
                        {packet.remaining}/{packet.data.total_count}
                    </Text>
                    {!chrome.skin.liveIndicatorInHeader && packet.isLive && (
                        <View
                            className="w-2 h-2 rounded-full ml-2"
                            style={{ backgroundColor: chrome.sc.liveIndicator }}
                        />
                    )}
                </View>
            </View>

            {/* 排行榜预览：web 端进行中时限高可滚动，避免按钮被推出视口 */}
            {packet.rank.length > 0 && (
                packet.isLive && Platform.OS === 'web' ? (
                    <View style={{ maxHeight: 360 }}>
                        <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false}>
                            <RankPreview
                                rank={packet.rank}
                                isLive={packet.isLive}
                                skin={chrome.skin}
                                sc={chrome.sc}
                                room={chrome.room}
                                onViewAll={events.onOpenRankModal}
                            />
                        </ScrollView>
                    </View>
                ) : (
                    <RankPreview
                        rank={packet.rank}
                        isLive={packet.isLive}
                        skin={chrome.skin}
                        sc={chrome.sc}
                        room={chrome.room}
                        onViewAll={events.onOpenRankModal}
                    />
                )
            )}

            {/* Config 按钮 + 表情反应 + 时间 */}
            <View className={chrome.skin.contentBottomClass}>
                <RedPacketConfigButtons
                    btns={packet.isLive ? packet.data.config?.start_btns : packet.data.config?.end_btns}
                    skin={chrome.skin}
                    sc={chrome.sc}
                    resolveField={chrome.resolveField}
                />
                <View className="flex-row items-end justify-between mt-1.5">
                    <View className="flex-1">
                        {packet.channelId && packet.pts ? (
                            <EmojiReactions
                                actionKey={packet.pts}
                                items={packet.reactions}
                                colors={chrome.colors}
                                isDark={chrome.isDark}
                                chipBg={chrome.sc.reactionChip}
                                countColor={chrome.sc.reactionCount}
                                picker={reactionPicker}
                                onToggleRequest={events.onToggleReaction}
                            />
                        ) : packet.reactions && packet.reactions.length > 0 ? (
                            <View className="flex-row flex-wrap gap-1">
                                {packet.reactions.map((r) => (
                                    <View
                                        key={r.emoji}
                                        className="flex-row items-center px-1.5 py-0.5 rounded-lg"
                                        style={{ backgroundColor: chrome.sc.reactionChip }}
                                    >
                                        <Text className="text-[13px]">{r.emoji}</Text>
                                        <Text
                                            className="text-[11px] font-semibold ml-1"
                                            style={{ color: chrome.sc.reactionCount }}
                                        >
                                            {r.count}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        ) : null}
                    </View>
                    <Text className="ml-2 text-[11px]" style={{ color: chrome.sc.time }}>{fmtHM(packet.ts)}</Text>
                </View>
            </View>
        </>
    );
});

