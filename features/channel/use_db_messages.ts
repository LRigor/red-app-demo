/**
 * useDbMessages — TG 风格：UI 只从 SQLite 读取消息，网络只往 DB 写。
 *
 * 核心机制：
 *  1. useSyncExternalStore 订阅 message_repo 的 channelVersion
 *  2. version 变化 → 异步 getMessages → 更新内部缓存 → 触发 re-render
 *  3. 首屏：同步读 version，若已有缓存则 DB 读取秒开（< 30ms）
 *  4. 所有写入（HTTP sync / WS 推送 / loadOlder）统一走 DB → notifyChannel → 自动刷新
 *  5. Web 端无 DB，退回纯 HTTP + useState 模式
 *
 * 与旧 useChannelMessages 的区别：
 *  - 不再有 useState<ChannelMessage[]> + 多路 setMessages
 *  - 不再有 useWs 内存追加（WS 推送全由 ws_bootstrap 写 DB）
 *  - loadOlder 走 sync_engine → DB → 自动通知
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

import {
    tryHandleRedPacketGrabbed,
    tryHandleRedPacketDeleted,
} from '@/features/red/packet';
import { APP_CONFIG } from '@/shared/consts/config';
import { WS_STATE_CONNECTED, WS_STATE_DISCONNECTED } from '@/shared/consts/ws';
import { useWs } from '@/shared/hooks/ws';
import { useWsStore } from '@/shared/hooks/ws/ws_store';
import { isDbAvailable } from '@/service/db';
import { getChannelVersion, getMessages, subscribeChannel } from '@/service/db/message_repo';
import { fetchChannelMessages } from '@/service/api/api_channel';
import { syncChannel, loadOlderMessages } from '@/service/sync/sync_engine';

import type { ChannelMessagesSetter, ChannelMsgItem } from '@/shared/types/channel';
import { type ChannelMessage, parseChannelMessage, WsMsgType } from '@/shared/types/ws_message';

import { dedupeRedPacketMessages } from './dedupe_messages';

function parseItems(items: ChannelMsgItem[]): ChannelMessage[] {
    const parsed = items.map((item, idx) =>
        parseChannelMessage(item as unknown as Record<string, unknown>, item.pts ?? idx),
    );
    return dedupeRedPacketMessages(parsed);
}

// 可展示消息类型（Chat, NewRedPacket, SystemNotice）
const WS_DISPLAY_TYPES = new Set<number>([WsMsgType.Chat, WsMsgType.NewRedPacket, WsMsgType.SystemNotice]);

/** 表情反应更新：仅改内存列表 */
function tryHandleReaction(setMessages: ChannelMessagesSetter, msg: ChannelMessage): boolean {
    if (msg.type !== WsMsgType.ReactionUpdate) return false;
    const data = msg.raw.data as Record<string, unknown> | undefined;
    if (data?.pts == null || data.reactions == null) return true;
    const targetPts = Number(data.pts);
    const raw = data.reactions;
    const nextReactions = Array.isArray(raw)
        ? raw as { emoji: string; count: number }[]
        : Object.entries(raw as Record<string, unknown>).map(([emoji, count]) => ({ emoji, count: Number(count) || 0 }));
    setMessages((prev) => {
        const idx = prev.findIndex((m) => m.id === targetPts && m.type !== WsMsgType.NewRedPacket);
        if (idx === -1) return prev;
        const next = prev.slice();
        next[idx] = { ...next[idx], reactions: nextReactions };
        return next;
    });
    return true;
}

// ── Web 端 fallback：保持纯 HTTP + useState 模式 ──

function useWebMessages(channelId: number | undefined, cfChannel: string) {
    const pageSize = APP_CONFIG.channelMessagePageSize;
    const [messages, setMessages] = useState<ChannelMessage[]>([]);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const channelIdRef = useRef(channelId);
    channelIdRef.current = channelId;
    const messagesRef = useRef(messages);
    messagesRef.current = messages;
    const loadingMoreRef = useRef(false);

    useEffect(() => {
        setMessages([]);
        setHasMore(true);
        if (channelId == null) { setHistoryLoading(false); return; }
        let cancelled = false;
        setHistoryLoading(true);
        fetchChannelMessages(channelId, pageSize)
            .then((items) => {
                if (cancelled || channelIdRef.current !== channelId) return;
                setMessages(parseItems(items));
                setHasMore(items.length >= pageSize);
            })
            .catch((e) => console.warn('[WebMessages] 加载失败:', e))
            .finally(() => { if (!cancelled) setHistoryLoading(false); });
        return () => { cancelled = true; };
    }, [channelId, pageSize]);

    // 断线重连补缺
    const wsState = useWsStore((s) => s.wsState);
    const prevWsRef = useRef(wsState);
    useEffect(() => {
        const prev = prevWsRef.current;
        prevWsRef.current = wsState;
        if (prev === WS_STATE_DISCONNECTED && wsState === WS_STATE_CONNECTED && channelId != null) {
            fetchChannelMessages(channelId, pageSize)
                .then((items) => {
                    if (channelIdRef.current !== channelId || items.length === 0) return;
                    setMessages(parseItems(items));
                })
                .catch((e) => console.warn('[WebMessages] reconnect 失败:', e));
        }
    }, [wsState, channelId, pageSize]);

    const loadOlder = useCallback(async () => {
        if (channelId == null || loadingMoreRef.current || !hasMore) return;
        const beforePts = messagesRef.current[0]?.id;
        if (beforePts === undefined) return;
        loadingMoreRef.current = true;
        setLoadingMore(true);
        try {
            const items = await fetchChannelMessages(channelId, pageSize, beforePts);
            if (channelIdRef.current !== channelId) return;
            if (items.length < pageSize) setHasMore(false);
            if (items.length > 0) {
                const older = parseItems(items);
                setMessages((prev) => {
                    const ids = new Set(prev.map((m) => m.id));
                    return dedupeRedPacketMessages([...older.filter((m) => !ids.has(m.id)), ...prev]);
                });
            }
        } catch (e) {
            console.warn('[WebMessages] loadOlder 失败:', e);
        } finally {
            loadingMoreRef.current = false;
            if (channelIdRef.current === channelId) setLoadingMore(false);
        }
    }, [channelId, pageSize, hasMore]);

    // WS 实时推送：内存即时更新（Web 端无 DB，直接操作 state）
    const wsActive = !historyLoading && cfChannel !== '';
    useWs(wsActive ? cfChannel : null, (raw) => {
        const msg = parseChannelMessage(raw, Date.now());
        // 红包领取 / 红包删除 / 表情反应 → 就地 patch 现有消息
        if (tryHandleRedPacketGrabbed(setMessages, msg)) return;
        if (tryHandleRedPacketDeleted(setMessages, msg)) return;
        if (tryHandleReaction(setMessages, msg)) return;
        // 可展示类型 → 追加到列表末尾
        if (WS_DISPLAY_TYPES.has(msg.type)) {
            setMessages((prev) => {
                if (prev.some((m) => m.id === msg.id && msg.id !== 0)) return prev;
                let base = prev;
                if (msg.type === WsMsgType.NewRedPacket) {
                    const newRedId = (msg.raw.data as Record<string, unknown> | undefined)?.red_id;
                    if (newRedId != null) {
                        base = prev.filter((m) => {
                            if (m.type !== WsMsgType.NewRedPacket) return true;
                            const rd = (m.raw.data as Record<string, unknown> | undefined)?.red_id;
                            return rd !== newRedId;
                        });
                    }
                }
                return dedupeRedPacketMessages([...base, msg]);
            });
        }
    });

    return { messages, historyLoading, loadingMore, hasMore, loadOlder };
}

// ── Native 端：TG 风格 DB-first ──

/** 创建 subscribeChannel 的 useSyncExternalStore 适配器 */
function useChannelVersion(channelId: number | undefined): number {
    const subscribe = useCallback(
        (onStoreChange: () => void) => {
            if (channelId == null) return () => {};
            return subscribeChannel(channelId, onStoreChange);
        },
        [channelId],
    );
    const getSnapshot = useCallback(
        () => (channelId != null ? getChannelVersion(channelId) : 0),
        [channelId],
    );
    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

function useNativeDbMessages(channelId: number | undefined, cfChannel: string) {
    const pageSize = APP_CONFIG.channelMessagePageSize;

    // 核心：订阅 DB 版本号，version 变化自动触发 re-render
    const version = useChannelVersion(channelId);

    const [messages, setMessages] = useState<ChannelMessage[]>([]);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const channelIdRef = useRef(channelId);
    channelIdRef.current = channelId;
    const loadingMoreRef = useRef(false);
    // 记录上次读取的 version，避免同一 version 重复读 DB
    const lastReadVersionRef = useRef(-1);
    // 已加载的消息总量（含翻页加载的旧消息），DB 读取时用它做 limit 保证不丢失
    const loadedCountRef = useRef(0);
    loadedCountRef.current = Math.max(loadedCountRef.current, messages.length);

    // ── 首屏加载：DB 缓存秒开；DB 空时等首批写入再关 loading ──
    // db-first 原则：UI 只看 DB。
    // - DB 有缓存：立即渲染 + 关 loading；syncChannel 后台跑补缺
    // - DB 空：保持骨架屏，谁先把数据写进 DB（HTTP sync 或 WS 推送），
    //          version effect 收到 notifyChannel 后重读 + 关 loading
    // - 兜底：HTTP 失败 + WS 也没消息时，FALLBACK_MS 后强制关 loading 显示空态
    useEffect(() => {
        setMessages([]);
        setHasMore(true);
        lastReadVersionRef.current = -1;
        loadedCountRef.current = 0;

        if (channelId == null) { setHistoryLoading(false); return; }
        let cancelled = false;
        setHistoryLoading(true);

        // 兜底：5 秒还没有任何数据写到 DB 就关骨架屏，避免界面一直 loading
        const fallbackTimer = setTimeout(() => {
            if (!cancelled) setHistoryLoading(false);
        }, 5000);

        (async () => {
            try {
                // 必须先快照「读取前」的版本号：getMessages 是异步的，await 期间
                // sync / WS 写入可能已推进版本。若用 await 之后的 version 标记已读，
                // version effect 会判定 version <= lastReadVersion 而跳过重读，
                // 导致首次进入（DB 空）时 WS 推过来的消息无法上屏。
                const versionBeforeRead = getChannelVersion(channelId);

                const cached = await getMessages(channelId, pageSize);
                if (cancelled) return;
                lastReadVersionRef.current = versionBeforeRead;

                if (cached.length > 0) {
                    setMessages(parseItems(cached));
                    setHasMore(cached.length >= pageSize);
                    // 有缓存：立刻关 loading 让卡片上屏，后台再 sync 补缺
                    setHistoryLoading(false);
                    clearTimeout(fallbackTimer);
                }
                // DB 空：不关 loading，等 version effect 收到首批数据再关

                // 后台 HTTP 同步：写 DB → notifyChannel → version 变化 → version effect 自动重读
                syncChannel(channelId, cfChannel, pageSize).catch((e) =>
                    console.warn('[DbMessages] syncChannel 失败:', e),
                );
            } catch (e) {
                console.warn('[DbMessages] 首屏加载失败:', e);
                if (!cancelled) {
                    setHistoryLoading(false);
                    clearTimeout(fallbackTimer);
                }
            }
        })();

        return () => {
            cancelled = true;
            clearTimeout(fallbackTimer);
        };
    }, [channelId, cfChannel, pageSize]);

    // ── DB 版本变化 → 异步重读消息（去抖：同一 version 不重复读） ──
    // 这里是 DB 唯一的"通知 UI"入口：HTTP sync / WS 推送 / loadOlder 写完 DB
    // 都会 notifyChannel → version++ → 触发这里重读。
    useEffect(() => {
        if (channelId == null || version <= lastReadVersionRef.current) return;
        lastReadVersionRef.current = version;

        // limit 取「已加载总量」和 pageSize 的较大值，确保翻页加载的旧消息不丢失
        const limit = Math.max(loadedCountRef.current, pageSize);
        let cancelled = false;

        // 延迟到空闲帧，不抢占当前渲染
        const rafId = requestAnimationFrame(() => {
            getMessages(channelId, limit).then((items) => {
                if (cancelled || channelIdRef.current !== channelId) return;
                if (items.length > 0) {
                    setMessages(parseItems(items));
                    loadedCountRef.current = Math.max(loadedCountRef.current, items.length);
                    // DB 第一次有数据 → 关 loading 让 FlashList 上屏（DB 空首屏的关键路径）
                    setHistoryLoading(false);
                }
            });
        });

        return () => { cancelled = true; cancelAnimationFrame(rafId); };
    }, [channelId, version, pageSize]);

    // ── 断线重连：后台同步 DB，version 变化自动刷新 ──
    const wsState = useWsStore((s) => s.wsState);
    const prevWsRef = useRef(wsState);
    useEffect(() => {
        const prev = prevWsRef.current;
        prevWsRef.current = wsState;
        if (prev === WS_STATE_DISCONNECTED && wsState === WS_STATE_CONNECTED && channelId != null) {
            syncChannel(channelId, cfChannel, pageSize).catch((e) =>
                console.warn('[DbMessages] reconnect 补缺失败:', e),
            );
        }
    }, [wsState, channelId, cfChannel, pageSize]);

    // 用 ref 记录最早消息 id，避免 loadOlder 依赖 messages 数组导致频繁重建
    const oldestMsgIdRef = useRef<number | undefined>(undefined);
    oldestMsgIdRef.current = messages[0]?.id;
    const hasMoreRef = useRef(hasMore);
    hasMoreRef.current = hasMore;

    // ── 加载更早消息：走 sync_engine → DB → 自动通知 ──
    const loadOlder = useCallback(async () => {
        if (channelId == null || loadingMoreRef.current || !hasMoreRef.current) return;
        const beforePts = oldestMsgIdRef.current;
        if (beforePts === undefined) return;

        loadingMoreRef.current = true;
        setLoadingMore(true);
        try {
            // 预增 loadedCount：写 DB 后 version effect 读取时 limit 必须包含这批旧消息
            loadedCountRef.current += pageSize;
            const result = await loadOlderMessages(channelId, cfChannel, beforePts, pageSize);
            if (channelIdRef.current !== channelId) return;
            if (!result.hasMore) setHasMore(false);
            // 数据已写入 DB → notifyChannel → version++ → effect 用增大后的 limit 读 DB
        } catch (e) {
            console.warn('[DbMessages] loadOlder 失败:', e);
        } finally {
            loadingMoreRef.current = false;
            if (channelIdRef.current === channelId) setLoadingMore(false);
        }
    }, [channelId, cfChannel, pageSize]);

    return { messages, historyLoading, loadingMore, hasMore, loadOlder };
}

// ── 统一导出：根据平台自动选择 ──

export function useDbMessages(channelId: number | undefined, cfChannel: string) {
    if (isDbAvailable()) {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        return useNativeDbMessages(channelId, cfChannel);
    }
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useWebMessages(channelId, cfChannel);
}
