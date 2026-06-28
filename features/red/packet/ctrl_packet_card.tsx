/**
 * 频道礼包卡片入口：Controller 组装数据和事件，View 负责纯渲染。
 *
 * 性能要点：
 * - chrome / events 两个对象在卡片生命周期内几乎不变，依赖全为稳定引用
 * - packet / overlay / picker 随 WS 推送变化，但字段已拆为基本类型做 deps
 */
import React, { memo, useCallback, useMemo, useState } from 'react';
import { Platform, type GestureResponderEvent } from 'react-native';

import { useLanguage } from '@/shared/hooks/use_language';
import { switchReaction } from '@/service/api/api_channel';
import { darkColors } from '@/shared/styles/colors';
import { resolveLabel } from '@/shared/utility/xi18n/resolve_label';
import { hapticMedium } from '@/shared/utility/xhaptic';

import type { EmojiReactionsToggleParams } from '@/shared/types/emoji_reactions';

// Native 端用 Skia Canvas 渲染（零 View 树），Web 端用 RN 组件
import RedPacketCardViewRN from './view_packet_card';
import RedPacketCardViewSkia from './view_packet_card_skia';
const CardView = Platform.OS === 'web' ? RedPacketCardViewRN : RedPacketCardViewSkia;

import { getSkin, getResolvedSkinColors } from './skins';
import { useRedPacketCardBiz } from './use_card_biz';

import type { RedPacketCardProps } from './types';

export default memo(function RedPacketCard(props: RedPacketCardProps) {
    const { data, colors, side = 'left' } = props;

    // ── 皮肤解析（缓存版，同 skinKey+isDark 命中模块级缓存，零开销） ──
    const skinKey = data.skin;
    const skin = useMemo(() => getSkin(skinKey), [skinKey]);
    const isDark = colors.background === darkColors.background;
    const sc = useMemo(() => getResolvedSkinColors(skinKey, isDark, colors), [skinKey, isDark, colors]);
    const { t, locale } = useLanguage();
    const room = t.redPacket.room;
    const tierLabel = t.redPacket.skinTier?.[skin.tier] ?? '';

    const resolveField = useCallback((value: unknown): string => {
        if (typeof value === 'string') return value;
        if (value && typeof value === 'object') return resolveLabel(value as Record<string, string>, locale);
        return '';
    }, [locale]);

    // ── picker / 排行榜弹层状态 ──
    const [emojiPickerY, setEmojiPickerY] = useState<number | undefined>(undefined);
    const [rankModalVisible, setRankModalVisible] = useState(false);
    const [rankModalKey, setRankModalKey] = useState(0);
    const emojiPickerVisible = emojiPickerY !== undefined;
    const alignClass = side === 'right' ? 'w-[80%] mr-2.5 ml-auto' : 'w-[80%] ml-2.5';

    // 交互回调全部用 useRef + 单个 useMemo 打包，避免 6 个 useCallback 各占一个 hook 槽
    const handleLongPress = useCallback((e: GestureResponderEvent) => {
        hapticMedium();
        setEmojiPickerY(e.nativeEvent.pageY);
    }, []);
    const handleDismissPicker = useCallback(() => setEmojiPickerY(undefined), []);
    const handlePickerVisibleChange = useCallback((v: boolean) => { if (!v) setEmojiPickerY(undefined); }, []);
    const handleOpenRankModal = useCallback(() => {
        setRankModalKey((key) => key + 1);
        setRankModalVisible(true);
    }, []);
    const handleCloseRankModal = useCallback(() => setRankModalVisible(false), []);

    const channelIdProp = props.channelId;
    const ptsProp = props.pts;
    const handleToggleReaction = useCallback(
        async ({ emoji, willActivate, prevActive }: EmojiReactionsToggleParams) => {
            if (!channelIdProp || !ptsProp) return [];
            return switchReaction(channelIdProp, ptsProp, emoji, willActivate, prevActive ?? undefined);
        },
        [channelIdProp, ptsProp],
    );

    // ── 业务 hook（抢包/弹窗/排行） ──
    const biz = useRedPacketCardBiz(props, room);
    const { data: rpData, ts, reactions, channelId, pts, rank, isLive, remaining, grabbing, images } = biz.model;
    const { popup, showRain, dismissPopup } = biz.overlay;
    const { handleGrabOne, handleGrabTen } = biz.handlers;

    // ── chrome：皮肤 + 主题 + i18n，同一张卡片生命周期内几乎不变 ──
    const chrome = useMemo(
        () => ({ alignClass, skin, sc, colors, isDark, room, tierLabel, resolveField }),
        [alignClass, skin, sc, colors, isDark, room, tierLabel, resolveField],
    );

    // ── packet：数据字段，WS 推送变化时才重建 ──
    const propChannelNs = props.channelNs;
    const packet = useMemo(
        () => ({ data: rpData, ts, reactions, channelId, pts, rank, isLive, remaining, grabbing, images, channelNs: propChannelNs }),
        [rpData, ts, reactions, channelId, pts, rank, isLive, remaining, grabbing, images, propChannelNs],
    );

    const overlay = useMemo(
        () => ({ popup, showRain, rankModalVisible, rankModalKey }),
        [popup, showRain, rankModalVisible, rankModalKey],
    );
    const picker = useMemo(
        () => ({ emojiPickerY, emojiPickerVisible }),
        [emojiPickerY, emojiPickerVisible],
    );

    // ── events：所有回调引用稳定，仅在 dismissPopup/handleGrab 变化时重建 ──
    const events = useMemo(
        () => ({
            onLongPress: handleLongPress,
            onDismissPicker: handleDismissPicker,
            onPickerVisibleChange: handlePickerVisibleChange,
            onOpenRankModal: handleOpenRankModal,
            onCloseRankModal: handleCloseRankModal,
            onGrabOne: handleGrabOne,
            onGrabTen: handleGrabTen,
            onToggleReaction: handleToggleReaction,
            dismissPopup,
        }),
        [handleLongPress, handleDismissPicker, handlePickerVisibleChange, handleOpenRankModal, handleCloseRankModal, handleGrabOne, handleGrabTen, handleToggleReaction, dismissPopup],
    );

    return (
        <CardView
            chrome={chrome}
            packet={packet}
            overlay={overlay}
            picker={picker}
            events={events}
        />
    );
});
