import { BlurView } from 'expo-blur'; // 毛玻璃效果组件
import { FlashList } from '@shopify/flash-list'; // 高性能列表，回收复用替代 FlatList 虚拟化
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutChangeEvent, Platform, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // 获取刘海屏/底部横条的安全距离
import useSWR from 'swr'; // 数据请求与缓存（初始加载用，保证首屏可靠性）
import { useImmer } from 'use-immer'; // 不可变状态管理

import { SWR_DIALOG_LIST } from '@/shared/consts/swr_keys'; // 会话列表 SWR key
import { useUser } from '@/shared/hooks/use_user'; // 用户会话：token 判断是否登录
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化：t.xxx 获取当前语言的文案
import { useTheme } from '@/shared/hooks/use_theme'; // 主题：colors 对象包含所有主题色值
import { fetchDialogList } from '@/service/api/api_dialog'; // 会话列表 HTTP API
import { getDialogs, upsertDialogs, subscribeDialogs } from '@/service/db/dialog_repo'; // 本地 DB 会话仓库
import { useWsConnection } from '@/shared/hooks/ws/ws_store'; // WebSocket 连接状态
import { BLUR_CONFIG } from '@/shared/styles/app'; // 毛玻璃效果配置
import { getFloatingTabBarInset } from '@/shared/styles/tab_bar'; // 浮动 TabBar 占用高度（含下安全区），用于列表底部预留
import { WsMsgType } from '@/shared/types/ws_message'; // 消息类型常量
import { formatChatTime } from '@/shared/utility/xtime/chat_time'; // 聊天时间格式化（类 TG 风格）
import ChannelListEmpty from './view_chat_list_empty'; // 列表空状态/错误状态组件
import ChannelListSkeleton from './view_chat_list_skeleton'; // 列表加载骨架屏
import DialogRow from './view_dialog_row'; // 会话行组件

import type { ChannelMsgItem } from '@/shared/types/channel';
import type { DialogItem } from '@/shared/types/dialog';
import { PressableFeedback } from 'heroui-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

/** 从 ChannelMsgItem 提取消息预览文案 */
function getLastMsgPreview(msg: ChannelMsgItem | null | undefined, labels: { imageMessage: string; redPacketMessage: string; systemMessage: string }): string {
    if (!msg) return '';
    if (msg.type === WsMsgType.Chat) {
        const data = msg.data as Record<string, unknown> | undefined;
        const text = data?.text ?? '';
        return String(text);
    }
    if (msg.type === WsMsgType.NewRedPacket) return labels.redPacketMessage;
    if (msg.type === WsMsgType.SystemNotice) return labels.systemMessage;
    return '';
}

export default function ChatListLayout({ titleSlot }: { titleSlot: React.ReactNode }) {
    const insets = useSafeAreaInsets(); // insets.top = 刘海高度, insets.bottom = 底部安全区高度
    const { t } = useLanguage();
    const { colors, isDark } = useTheme(); // colors.primary / colors.text 等主题色
    const { token } = useUser(); // token 用于控制 SWR 请求：未登录时不发请求
    const { reconnect } = useWsConnection();

    const [ui, setUi] = useImmer({ headerHeight: 0, refreshing: false });

    // ── TG 风格 DB-first + SWR 兜底：DB 缓存秒开 → SWR 拉取写 DB → WS 推送写 DB → 订阅自动刷新 ──
    const [dbDialogs, setDbDialogs] = useState<DialogItem[]>([]);

    // 1) DB 缓存秒开
    useEffect(() => {
        if (!token) return;
        getDialogs().then(setDbDialogs).catch(() => {});
    }, [token]);

    // 2) SWR 拉取写 DB（首屏可靠性保证：含 retry、缓存、revalidation）
    // key 带上 token，确保每次登录（即使同一用户 ID）都用独立缓存，不会把上次登录的空列表误返回
    const dialogSWR = useSWR<DialogItem[]>(
        token ? `${SWR_DIALOG_LIST}:${token}` : null,
        async () => {
            const res = await fetchDialogList();
            const list = res.list ?? [];
            upsertDialogs(list).catch(() => {});
            return list;
        },
    );

    // 3) WS 实时更新：DB 变更 → 订阅自动刷新（替代原来的 useDialogLastMsg 内存路径）
    useEffect(() => {
        if (!token) return;
        let timer: ReturnType<typeof setTimeout> | null = null;
        const unsub = subscribeDialogs(() => {
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => {
                timer = null;
                getDialogs().then(setDbDialogs).catch(() => {});
            }, 300);
        });
        return () => { unsub(); if (timer) clearTimeout(timer); };
    }, [token]);

    // 合并：SWR 数据优先（保证首屏可靠），无 SWR 时用 DB 缓存
    const dialogs = dialogSWR.data ?? (dbDialogs.length > 0 ? dbDialogs : []);
    const error = dialogSWR.error ? String(dialogSWR.error) : null;
    const loading = !dialogSWR.data && !dialogSWR.error && dbDialogs.length === 0;

    // 预计算每个对话的时间文案和消息预览
    const timeLabels = useMemo(() => ({ justNow: t.chatList.justNow, yesterday: t.chatList.yesterday }), [t.chatList.justNow, t.chatList.yesterday]);
    const previewLabels = useMemo(() => ({ imageMessage: t.chatList.imageMessage, redPacketMessage: t.chatList.redPacketMessage, systemMessage: t.chatList.systemMessage }), [t.chatList.imageMessage, t.chatList.redPacketMessage, t.chatList.systemMessage]);

    const dialogExtras = useMemo(() => {
        const map = new Map<string, { timeText: string; lastMsgPreview: string }>();
        for (const d of dialogs) {
            const key = `${d.peerType}-${d.peerId}`;
            const msg = d.lastMsg;
            const timeText = msg?.ts ? formatChatTime(msg.ts, timeLabels) : '';
            const lastMsgPreview = getLastMsgPreview(msg, previewLabels);
            map.set(key, { timeText, lastMsgPreview });
        }
        return map;
    }, [dialogs, timeLabels, previewLabels]);

    const onRefresh = async () => {
        setUi((d) => { d.refreshing = true; });
        await Promise.all([reconnect(), dialogSWR.mutate()]);
        setUi((d) => { d.refreshing = false; });
    };

    const handleHeaderLayout = useCallback((e: LayoutChangeEvent) => {
        const h = e?.nativeEvent?.layout?.height;
        if (h != null) setUi((d) => { d.headerHeight = h; });
    }, []);

    return (
        <View className="flex-1 bg-background">
            {/* 悬浮导航栏：Android 用半透明 View 替代 BlurView，避免实时合成开销 */}
            {Platform.OS === 'android' ? (
                <View
                    className="absolute z-10 left-0 right-0 top-0"
                    style={{ paddingTop: insets.top, backgroundColor: BLUR_CONFIG.background(isDark) }}
                    onLayout={handleHeaderLayout}
                >
                    <View className="h-11 flex-row items-end px-4">
                        <View className="flex-1">{titleSlot}</View>
                    </View>
                </View>
            ) : (
                <BlurView
                    key={isDark ? 'blur-dark' : 'blur-light'}
                    intensity={BLUR_CONFIG.intensity}
                    tint={isDark ? 'dark' : 'light'}
                    experimentalBlurMethod={BLUR_CONFIG.blurMethod}
                    blurReductionFactor={BLUR_CONFIG.blurReductionFactor}
                    className="absolute z-10 left-0 right-0 top-0"
                    style={{ paddingTop: insets.top, backgroundColor: BLUR_CONFIG.background(isDark) }}
                    onLayout={handleHeaderLayout}
                >
                    <View className="h-11 flex-row items-end px-4">
                        <View className="flex-1">{titleSlot}</View>
                    </View>
                </BlurView>
            )}

            {/* 会话列表 */}
            <DialogFlatList
                dialogs={dialogs}
                dialogExtras={dialogExtras}
                primaryColor={colors.primary}
                textColor={colors.text}
                textSecondaryColor={colors.textSecondary}
                headerHeight={ui.headerHeight}
                bottomInset={getFloatingTabBarInset(insets.bottom)}
                refreshing={ui.refreshing}
                onRefresh={onRefresh}
                loading={loading}
                error={error}
                emptyText={t.chatList.empty}
                emptyHint={t.chatList.emptyHint}
                retryText={t.chatList.retry}
                isDark={isDark}
            />
        </View>
    );
}

/** 节流间隔：实时数据（最后消息）变化后，延迟刷新列表行 */
const LIST_REFRESH_THROTTLE_MS = 1500;

/** 会话 FlatList — 隔离引用变化，renderItem 保持稳定 */
function DialogFlatList({ dialogs, dialogExtras, primaryColor, textColor, textSecondaryColor, headerHeight, bottomInset, refreshing, onRefresh, loading, error, emptyText, emptyHint, retryText, isDark }: {
    dialogs: DialogItem[];
    dialogExtras: Map<string, { timeText: string; lastMsgPreview: string }>;
    primaryColor: string; textColor: string; textSecondaryColor: string;
    headerHeight: number; bottomInset: number; refreshing: boolean; onRefresh: () => void;
    loading: boolean; error: string | null; emptyText: string; emptyHint?: string; retryText: string;
    isDark: boolean;
}) {
    const extrasRef = useRef(dialogExtras);
    extrasRef.current = dialogExtras;

    // 节流版本号：dialogExtras 变化后，延迟 N 秒才递增版本号
    // 这样 FlashList 每 N 秒最多重渲染一次行，而不是每条 WS 消息都触发
    const [extraVer, setExtraVer] = useState(0);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(() => {
        if (!timerRef.current) {
            timerRef.current = setTimeout(() => {
                timerRef.current = null;
                setExtraVer((v) => v + 1);
            }, LIST_REFRESH_THROTTLE_MS);
        }
    }, [dialogExtras]);
    useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

    const renderItem = useCallback(({ item }: { item: DialogItem }) => {
        const key = `${item.peerType}-${item.peerId}`;
        const extras = extrasRef.current.get(key) ?? { timeText: '', lastMsgPreview: '' };
        return (
            <DialogRow
                dialog={item}
                primaryColor={primaryColor}
                textColor={textColor}
                textSecondaryColor={textSecondaryColor}
                timeText={extras.timeText}
                lastMsgPreview={extras.lastMsgPreview}
            />
        );
    }, [primaryColor, textColor, textSecondaryColor]);

    const keyExtractor = useCallback((item: DialogItem) => `${item.peerType}-${item.peerId}`, []);

    if (loading && dialogs.length === 0) {
        return (
            <View style={{ flex: 1, paddingTop: headerHeight, paddingBottom: bottomInset }}>
                <ChannelListSkeleton />
            </View>
        );
    }

    return (
        <FlashList
            data={dialogs}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: headerHeight, paddingBottom: bottomInset }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={loading ? <ChannelListSkeleton /> : <ChannelListEmpty error={error} onRetry={onRefresh} emptyText={emptyText} emptyHint={emptyHint} retryText={retryText} />}
            extraData={`${extraVer}-${isDark}`}
        />
    );
}
