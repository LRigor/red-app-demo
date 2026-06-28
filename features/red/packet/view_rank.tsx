/**
 * 排行榜 UI 对齐 git `2724ddd`：`components/channel/redpacket/red_packet_card.tsx` 内 RankRow / RankPreview / RankModal。
 */
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { LinearGradient } from 'expo-linear-gradient';
import React, { memo } from 'react';
import { Image, Modal, Platform, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { DollarBillsIcon, RedEnvelopeIcon } from '@/shared/ui/icons/red_packet_icons'; // 排行行礼包 / 纸币图标
import { shadow } from '@/shared/utility/xstyle/shadow';
import { shiftTimeStr } from '@/shared/utility/xtime/format'; // UTC+0 "HH:MM:SS" → 配置时区
import {
    RED_PACKET_CARD_NICKNAME_MAX_LEN,
    RED_PACKET_CARD_NICKNAME_TRUNCATE_KEEP,
    RED_PACKET_CARD_RANK_PREVIEW_COUNT,
} from './consts';
import { CanvasStatusIcon } from '@/features/test/red_packet_icon_compare'; // 火焰 / 烟花 Canvas 动画图标

import type { RedPacketRankModalProps, RedPacketRankPreviewProps, RedPacketRankRowProps } from './types';

/** 排行榜左侧奖牌/礼包图标槽位，iOS emoji 渲染需要更宽行高避免裁切 */
const RANK_ICON_SLOT_SIZE = 18;
const RANK_MEDAL_FONT_SIZE = 18;

function truncateNickname(name: string): string {
    return name.length > RED_PACKET_CARD_NICKNAME_MAX_LEN
        ? `${name.slice(0, RED_PACKET_CARD_NICKNAME_TRUNCATE_KEEP)}...`
        : name;
}


/** 单行排名（2724ddd 布局：左礼包格 / 金额 / 时间 / 纸币 / 昵称） */
const RankRow = memo(function RankRow(props: RedPacketRankRowProps) {
    const { item, index, amountColor, skin, sc, timeColor, nameColor } = props;

    return (
        <View className="flex-row items-center" style={{ minHeight: 22 }}>
            <View
                className="items-center justify-center"
                style={{
                    width: RANK_ICON_SLOT_SIZE,
                    height: RANK_ICON_SLOT_SIZE,
                }}
            >
                {index < 3 ? (
                    <Text
                        className="font-bold"
                        style={{
                            color: '#F59E0B',
                            fontSize: RANK_MEDAL_FONT_SIZE,
                            lineHeight: RANK_ICON_SLOT_SIZE,
                            textAlign: 'center',
                        }}
                    >
                        {MEDALS[index]}
                    </Text>
                ) : (
                    <RedEnvelopeIcon width={16} height={20} />
                )}
            </View>
            <Text
                className="text-[14px] text-right font-bold"
                style={{ color: amountColor, lineHeight: 16, minWidth: 44 }}
                numberOfLines={1}
            >
                {skin.amountFormat === 'locale' ? item.amount.toLocaleString() : item.amount.toString()}
            </Text>
            <Text
                className="text-[14px] ml-2"
                style={{ color: timeColor ?? sc.rankTime, lineHeight: 16, minWidth: 92, flexShrink: 0 }}
                numberOfLines={1}
                >
                ({shiftTimeStr(item.grabbedAt)})
            </Text>
            <View className="mx-1 items-center justify-center" style={{ width: 16, height: 16 }}>
                <DollarBillsIcon />
            </View>
            <Text className="text-[14px] flex-1" style={{ color: nameColor ?? sc.rankName, lineHeight: 16 }}>
                {truncateNickname(item.nickname)}
            </Text>
        </View>
    );
});

/** 排行榜弹框内部内容（抽出以支持渐变/纯色两种背景容器） */
const RankModalContent = memo(function RankModalContent(props: {
    rank: RedPacketRankModalProps['rank'];
    isLive: boolean;
    skin: RedPacketRankModalProps['skin'];
    sc: RedPacketRankModalProps['sc'];
    room: RedPacketRankModalProps['room'];
    images?: string[];
    onClose: () => void;
    titleColor: string;
    subColor: string;
    amountColor: string;
    closeIconColor: string;
    closeBg: string;
}) {
    const { rank, isLive, skin, sc, room, images, onClose, titleColor, subColor, amountColor, closeIconColor, closeBg } = props;
    const imgUrl = images?.[0];

    return (
        <>
            {/* 标题行：左侧圆形配图 + 火焰/烟花 + 标题，右侧关闭 */}
            <View className="flex-row items-center justify-between px-5 pt-5 pb-3">
                <View className="flex-row items-center gap-2.5">
                    {imgUrl && (
                        <Image
                            source={{ uri: imgUrl }}
                            style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: sc.glowColor || 'rgba(255,255,255,0.2)' }}
                            resizeMode="cover"
                        />
                    )}
                    <CanvasStatusIcon isLive={isLive} size={36} />
                    <Text className="text-base font-bold" style={{ color: titleColor }}>
                        {room.ranking}
                    </Text>
                    <CanvasStatusIcon isLive={isLive} size={36} />
                    <Text className="text-xs" style={{ color: subColor }}>
                        ({rank.length})
                    </Text>
                </View>
                <TouchableOpacity
                    onPress={onClose}
                    activeOpacity={0.6}
                    className="w-8 h-8 rounded-full items-center justify-center"
                    style={{ backgroundColor: closeBg }}
                    accessibilityRole="button"
                    accessibilityLabel={room.rankModalClose}
                >
                    <FontAwesome name="close" size={14} color={closeIconColor} />
                </TouchableOpacity>
            </View>

            {/* 排行列表：显示全部，不截断 */}
            <ScrollView className="px-4 pb-6" showsVerticalScrollIndicator style={{ flexShrink: 1 }}>
                {rank.map((item, i) => (
                    <RankRow
                        key={`${item.uid}-${item.grabbedAt}-${i}`}
                        item={item}
                        index={i}
                        amountColor={amountColor}
                        skin={skin}
                        sc={sc}
                        timeColor={subColor}
                        nameColor={titleColor}
                    />
                ))}
                <View style={{ height: 32 }} />
            </ScrollView>
        </>
    );
});

/** 排行榜居中弹框 */
export const RankModal = memo(function RankModal({
    visible,
    onClose,
    rank,
    isLive,
    skin,
    sc,
    colors,
    room,
    images,
}: RedPacketRankModalProps) {
    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View className="flex-1 justify-center items-center bg-black/50">
                <Pressable
                    className="absolute inset-0"
                    onPress={onClose}
                    accessibilityRole="button"
                    accessibilityLabel={room.rankModalDismissA11y}
                />
                <View
                    className="rounded-3xl overflow-hidden"
                    style={RANK_MODAL_CARD_STYLE}
                >
                    {/* 跟随皮肤主题：有渐变色用渐变背景，否则用卡片背景色 */}
                    {skin.useGradient && sc.gradientColors.length >= 2 ? (
                        <LinearGradient
                            colors={sc.gradientColors as [string, string, ...string[]]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <RankModalContent
                                rank={rank} isLive={isLive} skin={skin} sc={sc} room={room} images={images}
                                onClose={onClose} titleColor={sc.text} subColor={sc.sub}
                                amountColor={isLive ? sc.amountLive : sc.amountEnded}
                                closeIconColor={sc.text} closeBg={sc.configBg}
                            />
                        </LinearGradient>
                    ) : (
                        <View style={{ backgroundColor: colors.card }}>
                            <RankModalContent
                                rank={rank} isLive={isLive} skin={skin} sc={sc} room={room} images={images}
                                onClose={onClose} titleColor={colors.text} subColor={colors.textSecondary}
                                amountColor={isLive ? colors.primary : '#EF4444'}
                                closeIconColor={colors.textSecondary} closeBg="rgba(128,128,128,0.15)"
                            />
                        </View>
                    )}
                </View>
            </View>
        </Modal>
    );
});

/** 卡片内预览排行榜（2724ddd：外边距 + 仅条目数≥阈值时显示「查看更多」） */
export const RankPreview = memo(function RankPreview({
    rank,
    isLive,
    skin,
    sc,
    room,
    onViewAll,
}: RedPacketRankPreviewProps) {
    // 安卓上限制预览行数为 10，减少首屏 View 节点数
    const maxPreview = Platform.OS === 'android' ? Math.min(RED_PACKET_CARD_RANK_PREVIEW_COUNT, 10) : RED_PACKET_CARD_RANK_PREVIEW_COUNT;
    const preview = rank.slice(0, maxPreview);
    const amountColor = isLive ? sc.amountLive : sc.amountEnded;
    const hasMore = rank.length >= maxPreview;

    return (
        <View style={{ marginTop: 6, marginBottom: 2 }} className="mx-2">
            {preview.map((item, i) => (
                <RankRow
                    key={`${item.uid}-${item.grabbedAt}-${i}`}
                    item={item}
                    index={i}
                    amountColor={amountColor}
                    skin={skin}
                    sc={sc}
                />
            ))}
            {hasMore && (
                <TouchableOpacity
                    className="flex-row items-center justify-center py-1.5 mt-1"
                    activeOpacity={0.6}
                    onPress={onViewAll}
                >
                    <Text className="text-[12px] font-semibold" style={{ color: sc.sub }}>
                        {room.viewRank} ({rank.length})
                    </Text>
                    <FontAwesome name="angle-down" size={14} color={sc.sub} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
            )}
        </View>
    );
});

/** 排行榜前三名奖牌 emoji */
const MEDALS = ['🥇', '🥈', '🥉'] as const;

/** 排行榜弹框卡片样式：居中 + 阴影 */
const RANK_MODAL_CARD_STYLE = Platform.select({
    ios: {
        maxHeight: '70%', width: '88%', maxWidth: 420, zIndex: 10,
        ...shadow({ color: '#000', offsetY: 16, opacity: 0.4, radius: 32 }),
    },
    android: {
        maxHeight: '70%', width: '88%', maxWidth: 420, zIndex: 10,
        elevation: 24,
    },
    default: {
        maxHeight: '70%', width: '88%', maxWidth: 420, zIndex: 10,
        ...shadow({ color: '#000', offsetY: 16, opacity: 0.4, radius: 32 }),
    },
}) as Record<string, unknown>;
