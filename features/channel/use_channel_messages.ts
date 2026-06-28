/**
 * 频道房间消息管理 Hook — DB-first 架构 + 首屏性能优化。
 *
 * 核心策略：
 *  1. 首屏从 SQLite 读缓存秒开（< 30ms），立即结束 spinner
 *  2. 后台 HTTP 同步只写 DB，不阻塞 UI
 *  3. DB 变更通知延迟到空闲帧才刷新，不抢占首屏渲染
 *  4. WS 推送走内存即时更新（礼包状态/反应/新消息），不等 DB 链路
 *  5. Web 端无 DB，退回纯 HTTP + 内存模式
 */
import { useIsFocused } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
    tryHandleRedPacketDeleted,
    tryHandleRedPacketGrabbed,
} from '@/features/red/packet';
import { APP_CONFIG } from '@/shared/consts/config';
import { WS_STATE_CONNECTED, WS_STATE_DISCONNECTED } from '@/shared/consts/ws';
import { useWs } from '@/shared/hooks/ws';
import { useWsStore } from '@/shared/hooks/ws/ws_store';
import { fetchChannelMessages } from '@/service/api/api_channel';
import { isDbAvailable } from '@/service/db';
import { getMessages, subscribeChannel } from '@/service/db/message_repo';
import { syncChannel } from '@/service/sync/sync_engine';

import type { ChannelMessagesSetter, ChannelMsgItem } from '@/shared/types/channel';
import { type ChannelMessage, parseChannelMessage, WsMsgType } from '@/shared/types/ws_message';

import { dedupeRedPacketMessages } from './dedupe_messages';

function parseItems(items: ChannelMsgItem[]): ChannelMessage[] {
    const parsed = items.map((item, idx) =>
        parseChannelMessage(item as unknown as Record<string, unknown>, item.pts ?? idx),
    );
    return dedupeRedPacketMessages(parsed);
}

function normalizeReactions(input: unknown): { emoji: string; count: number }[] {
    if (Array.isArray(input)) return input as { emoji: string; count: number }[];
    if (input && typeof input === 'object') {
        return Object.entries(input as Record<string, unknown>).map(([emoji, count]) => ({
            emoji,
            count: Number(count) || 0,
        }));
    }
    return [];
}

/** 表情反应更新：仅改内存列表（不持久化，与 DB 的消息体分离） */
function tryHandleReaction(setMessages: ChannelMessagesSetter, msg: ChannelMessage): boolean {
    if (msg.type !== WsMsgType.ReactionUpdate) return false;
    const data = msg.raw.data as Record<string, unknown> | undefined;
    if (data?.pts == null || data.reactions == null) return true;

    const targetPts = Number(data.pts);
    const nextReactions = normalizeReactions(data.reactions);
    setMessages((prev) => {
        const idx = prev.findIndex((m) => m.id === targetPts && m.type !== WsMsgType.NewRedPacket);
        if (idx === -1) return prev;
        const next = prev.slice();
        next[idx] = { ...next[idx], reactions: nextReactions };
        return next;
    });
    return true;
}

/** DB 变更刷新的延迟（ms）：首屏渲染完成后再从 DB 刷新，避免抢占渲染帧 */
const DB_REFRESH_DELAY_MS = 200;

const DISPLAY_TYPES = new Set<number>([WsMsgType.Chat, WsMsgType.NewRedPacket, WsMsgType.SystemNotice]);

export function useChannelMessages(channelId: number | undefined, cfChannel: string) {
    const isFocused = useIsFocused();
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

    // ── 从 DB 读取消息并更新状态 ──
    const refreshFromDb = useCallback(async (cid: number, limit: number) => {
        const items = await getMessages(cid, limit);
        if (channelIdRef.current !== cid) return;
        if (items.length > 0) setMessages(parseItems(items));
    }, []);

    // ── DB-first 加载：读缓存秒开 → 后台静默同步 ──
    useEffect(() => {
        setMessages([]);
        setLoadingMore(false);
        setHasMore(true);

        if (channelId == null) {
            setHistoryLoading(false);
            return;
        }

        let cancelled = false;
        setHistoryLoading(true);

        (async () => {
            const dbEnabled = isDbAvailable();
            try {
                if (dbEnabled) {
                    // Step 1: DB 缓存秒开（通常 < 30ms），立即结束 spinner
                    const cached = await getMessages(channelId, pageSize);
                    if (cancelled || channelIdRef.current !== channelId) return;
                    if (cached.length > 0) {
                        setMessages(parseItems(cached));
                        setHasMore(cached.length >= pageSize);
                    }
                    // 无论有无缓存，立即结束 loading 让列表/空态先渲染
                    setHistoryLoading(false);

                    // Step 2: 后台 HTTP 同步（不阻塞 UI），写入 DB 后由 subscribeChannel 延迟通知刷新
                    syncChannel(channelId, cfChannel, pageSize).catch((e) =>
                        console.warn('[ChannelRoom] syncChannel 失败:', e),
                    );
                } else {
                    // Web: 直接 HTTP 加载
                    const items = await fetchChannelMessages(channelId, pageSize);
                    if (cancelled || channelIdRef.current !== channelId) return;
                    setMessages(parseItems(items));
                    setHasMore(items.length >= pageSize);
                }
            } catch (e) {
                console.warn('[ChannelRoom] 加载失败:', e);
            } finally {
                if (!cancelled && channelIdRef.current === channelId) setHistoryLoading(false);
            }
        })();

        return () => { cancelled = true; };
    }, [channelId, cfChannel, pageSize]);

    // ── DB 变更延迟刷新：syncChannel / WS 写入 DB 后触发，延迟到空闲帧执行 ──
    useEffect(() => {
        if (channelId == null || !isDbAvailable() || !isFocused) return;

        let timer: ReturnType<typeof setTimeout> | null = null;
        const unsub = subscribeChannel(channelId, () => {
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => {
                timer = null;
                refreshFromDb(channelId, Math.max(messagesRef.current.length, pageSize));
            }, DB_REFRESH_DELAY_MS);
        });

        return () => {
            unsub();
            if (timer) clearTimeout(timer);
        };
    }, [channelId, isFocused, pageSize, refreshFromDb]);

    // ── 加载更早消息 ──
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
                    const filtered = older.filter((m) => !ids.has(m.id));
                    if (filtered.length === 0) return prev;
                    return dedupeRedPacketMessages([...filtered, ...prev]);
                });
            }
        } catch (e) {
            console.warn('[ChannelRoom] 加载更多消息失败:', e);
        } finally {
            loadingMoreRef.current = false;
            if (channelIdRef.current === channelId) setLoadingMore(false);
        }
    }, [channelId, pageSize, hasMore]);

    // ── 断线重连：后台同步 DB，由 subscribeChannel 自动刷新 ──
    const wsState = useWsStore((s) => s.wsState);
    const prevWsStateRef = useRef(wsState);
    useEffect(() => {
        const prev = prevWsStateRef.current;
        prevWsStateRef.current = wsState;
        if (prev === WS_STATE_DISCONNECTED && wsState === WS_STATE_CONNECTED && channelId != null) {
            if (isDbAvailable()) {
                syncChannel(channelId, cfChannel, pageSize).catch((e) =>
                    console.warn('[ChannelRoom] reconnect 补缺失败:', e),
                );
            } else {
                fetchChannelMessages(channelId, pageSize)
                    .then((items) => {
                        if (channelIdRef.current !== channelId || items.length === 0) return;
                        setMessages(parseItems(items));
                    })
                    .catch((e) => console.warn('[ChannelRoom] reconnect 补缺失败:', e));
            }
        }
    }, [wsState, channelId, cfChannel, pageSize]);

    // ── WS 推送处理：内存即时更新，不等 DB 链路 ──
    const wsActive = isFocused && !historyLoading;
    useWs(wsActive ? cfChannel : null, (raw) => {
        const msg = parseChannelMessage(raw, Date.now());
        if (tryHandleRedPacketGrabbed(setMessages, msg)) return;
        if (tryHandleRedPacketDeleted(setMessages, msg)) return;
        if (tryHandleReaction(setMessages, msg)) return;

        // 所有平台都走内存即时追加（Native 端 DB 链路会延迟 200ms 后再刷新，不影响即时体验）
        if (DISPLAY_TYPES.has(msg.type)) {
            setMessages((prev) => {
                if (prev.some((m) => m.id === msg.id && msg.id !== 0)) return prev;
                // 红包消息重新推送时（同 red_id 新 pts），先移除旧的再追加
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

    return { messages, historyLoading, isSyncing: false, loadingMore, hasMore, loadOlder };
}
