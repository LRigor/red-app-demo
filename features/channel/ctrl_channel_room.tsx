import { useFocusEffect } from '@react-navigation/native';
import { FlashList } from '@shopify/flash-list';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';
import {
    CHANNEL_FLASH_LIST_DRAW_DISTANCE,
    CHANNEL_FLASH_LIST_SCROLL_EVENT_THROTTLE_MS,
    CHANNEL_LIST_BOTTOM_ACTION_SAFE_GAP,
} from '@/features/channel/consts';
import { NAV_BAR_HEIGHT } from '@/shared/consts/tab';
import { AnalyticsEvents, logEvent } from '@/service/analytics';
import { useDbMessages } from './use_db_messages';
import { usePresence } from './use_presence';
import { useScrollToLatest } from './use_scroll_to_latest';

import type { Channel } from '@/shared/types/channel';
import { WsMsgType, type ChannelMessage } from '@/shared/types/ws_message';

import ChannelBottomBar from './view_channel_bottom_bar';
import ChannelEmptyState from './view_channel_empty';
import ChannelHeader from './view_channel_header';
import ChannelMessageItem from './view_message_item';
import RoomSkeleton from './view_room_skeleton';
import ScrollToBottomButton from './view_scroll_to_bottom';

const IS_ANDROID = Platform.OS === 'android';
/** 安卓底栏预估高度，避免首帧 paddingBottom 为 0 导致 FlashList 二次布局 */
const ANDROID_BOTTOM_BAR_EST = 56;

/**
 * 分帧挂载：将重组件的挂载分散到多个渲染帧，避免单帧 JS 负载过高导致动画卡顿。
 * stage 0 → 极轻骨架（Header + BottomBar）
 * stage 1 → 骨架屏 shimmer + 触发 DB 读取
 * stage 2 → FlashList 消息列表
 */
function useStagedMount(): number {
    const [stage, setStage] = useState(0);
    useEffect(() => {
        const raf1 = requestAnimationFrame(() => setStage(1));
        return () => cancelAnimationFrame(raf1);
    }, []);
    useEffect(() => {
        if (stage < 1) return;
        const raf2 = requestAnimationFrame(() => setStage(2));
        return () => cancelAnimationFrame(raf2);
    }, [stage]);
    return stage;
}

interface Props {
    channel: Channel;
    topInset: number;
}

/**
 * 频道房间主体组件
 * FlashList v2：正序数据 + startRenderingFromBottom + maintainVisibleContentPosition
 * 对齐 TG 级聊天体验：首屏从底部开始、prepend 不跳、新消息自动沉底
 */
export default function ChannelRoom({ channel, topInset }: Props) {
    const stage = useStagedMount();
    const { t } = useLanguage();
    const { colors } = useTheme();
    const cfChannel = channel.cfChannel ?? '';

    useEffect(() => {
        logEvent(AnalyticsEvents.CHANNEL_ENTER, {
            channel_id: channel.id,
            channel_name: channel.name ?? '',
            ns: channel.ns ?? 0,
            channel_type: channel.type ?? 0,
        });
    }, [channel.id]);

    // stage >= 1 才触发 DB 读取，stage 0 时传 undefined 跳过
    const dbChannelId = stage >= 1 ? channel.id : undefined;
    const {
        messages,
        historyLoading,
        loadingMore,
        loadOlder,
    } = useDbMessages(dbChannelId, cfChannel);
    const packetMessages = useMemo(() => messages.filter((item) => item.type === WsMsgType.NewRedPacket), [messages]);

    const { onlineCount } = usePresence(cfChannel);

    const {
        listRef,
        showScrollDown,
        handleScroll,
        handleContentSizeChange,
        scrollToLatest,
        scrollToBottom,
    } = useScrollToLatest(packetMessages);

    useFocusEffect(useCallback(() => { scrollToBottom(); }, [scrollToBottom]));

    const [bottomBarHeight, setBottomBarHeight] = useState(IS_ANDROID ? ANDROID_BOTTOM_BAR_EST : 0);
    const channelId = channel.id;
    const channelType = channel.type;
    const channelNs = channel.ns;
    const handleBottomBarLayout = useCallback((h: number) => {
        setBottomBarHeight((prev) => Math.abs(prev - h) > 2 ? h : prev);
    }, []);

    const headerPadding = topInset + NAV_BAR_HEIGHT;
    const listBottomPadding = bottomBarHeight + CHANNEL_LIST_BOTTOM_ACTION_SAFE_GAP;

    const keyExtractor = useCallback((item: ChannelMessage) => String(item.id), []);
    const stableChannel = useMemo(() => channel, [channelId, channelType, channelNs]);
    const renderItem = useCallback(({ item }: { item: ChannelMessage }) => (
        <ChannelMessageItem msg={item} colors={colors} channel={stableChannel} />
    ), [colors, stableChannel]);

    const listExtraData = useMemo(() => ({ colors, channelId }), [colors, channelId]);
    const contentContainerStyle = useMemo(() => ({
        paddingTop: headerPadding + 4,
        paddingBottom: listBottomPadding,
    }), [headerPadding, listBottomPadding]);
    const getItemType = useCallback((item: ChannelMessage) => item.type, []);
    const maintainVisibleContentPosition = useMemo(
        () => ({ startRenderingFromBottom: true }),
        [],
    );
    const listEmptyComponent = useMemo(
        () => <ChannelEmptyState loading={false} emptyText={t.redPacket.room.noPacket} />,
        [t.redPacket.room.noPacket],
    );

    // 是否可以显示 FlashList：stage 2 + 数据就绪
    const showList = stage >= 2 && !historyLoading;
    // 是否显示骨架屏：stage 1+ 且数据未就绪
    const showSkeleton = stage >= 1 && !showList;

    return (
        <View className="flex-1 bg-background">
            <ChannelHeader
                name={channel.name}
                icon={channel.icon}
                description={channel.description}
                channelNs={channel.ns}
                onlineCount={onlineCount}
            />

            <View className="flex-1 bg-background">
                {showList && (
                    <FlashList
                        ref={listRef}
                        data={packetMessages}
                        extraData={listExtraData}
                        drawDistance={CHANNEL_FLASH_LIST_DRAW_DISTANCE}
                        getItemType={getItemType}
                        keyExtractor={keyExtractor}
                        showsVerticalScrollIndicator={false}
                        style={styles.list}
                        contentContainerStyle={contentContainerStyle}
                        onScroll={handleScroll}
                        scrollEventThrottle={CHANNEL_FLASH_LIST_SCROLL_EVENT_THROTTLE_MS}
                        maintainVisibleContentPosition={maintainVisibleContentPosition}
                        onContentSizeChange={handleContentSizeChange}
                        onStartReached={loadOlder}
                        onStartReachedThreshold={0.3}
                        renderItem={renderItem}
                        ListEmptyComponent={listEmptyComponent}
                    />
                )}

                {showSkeleton && (
                    <RoomSkeleton paddingTop={headerPadding + 4} paddingBottom={listBottomPadding} />
                )}

                {loadingMore && (
                    <View
                        className="absolute left-0 right-0 items-center"
                        style={{ top: headerPadding + 8 }}
                        pointerEvents="none"
                    >
                        <View className="px-4 py-1.5 rounded-full bg-card/90">
                            <ActivityIndicator size="small" color={colors.primary} />
                        </View>
                    </View>
                )}
            </View>

            {showScrollDown && (
                <ScrollToBottomButton
                    onPress={scrollToLatest}
                    bottom={bottomBarHeight + 16}
                    iconColor={colors.text}
                />
            )}

            <ChannelBottomBar channelNs={channel.ns} onLayout={handleBottomBarLayout} />
        </View>
    );
}

const styles = StyleSheet.create({
    list: { flex: 1 },
});
