/**
 * useWsSubscribe — 频道订阅 + 中央消息分发。
 *
 * 连接成功后批量订阅所有 cf 频道 + 个人频道，
 * 并注册中央 message handler，按消息类型路由到对应处理器。
 * 所有 WS 数据通过 syncEngine 写入 SQLite（TG DB-first），UI 从 DB 读取。
 */
import { useEffect, useMemo } from 'react';

import { onChannelMessage, subscribeAll } from '@/service/centrifugo';
import { deleteRedPacketMessage, updateMessageReactions, updateRedPacketGrabbed } from '@/service/db/message_repo';
import { onWsMessage } from '@/service/sync/sync_engine';
import { WS_STATE_CONNECTED } from '@/shared/consts/ws';
import { WsMsgType } from '@/shared/types/ws_message';
import { useWsStore } from './ws_store';

/** 可展示消息类型集合（与 useDialogLastMsg 保持一致） */
const DISPLAY_TYPES: Set<number> = new Set([WsMsgType.Chat, WsMsgType.NewRedPacket, WsMsgType.SystemNotice]);

// ── 消息处理器 ──

type MsgCtx = { channelId: number; inner: Record<string, unknown> };

function handleRedPacketGrabbed({ channelId, inner }: MsgCtx) {
    const rid = Number(inner.packet_id);
    const remaining = inner.remaining != null ? Number(inner.remaining) : undefined;
    const grabDelta = Number(inner.grab_count ?? 1);
    const rank = Array.isArray(inner.rank) ? inner.rank : undefined;
    updateRedPacketGrabbed(channelId, rid, remaining, grabDelta, rank).catch(() => {});
}

function handleDeleteRedPacket({ channelId, inner }: MsgCtx) {
    if (inner.red_id != null) {
        deleteRedPacketMessage(channelId, Number(inner.red_id)).catch(() => {});
    }
}

function handleReactionUpdate({ channelId, inner }: MsgCtx) {
    const targetPts = Number(inner.pts ?? 0);
    const reactions = inner.reactions;
    if (targetPts > 0 && reactions) {
        const parsed = Array.isArray(reactions)
            ? reactions as { emoji: string; count: number }[]
            : Object.entries(reactions as Record<string, unknown>).map(([emoji, count]) => ({
                emoji, count: Number(count) || 0,
            }));
        updateMessageReactions(channelId, targetPts, parsed).catch(() => {});
    }
}

/** 非展示类消息 → DB 副作用 handler map */
const SIDE_EFFECT_HANDLERS: Partial<Record<number, (ctx: MsgCtx) => void>> = {
    [WsMsgType.RedPacketGrabbed]: handleRedPacketGrabbed,
    [WsMsgType.DeleteRedPacket]: handleDeleteRedPacket,
    [WsMsgType.ReactionUpdate]: handleReactionUpdate,
};

export function useWsSubscribe(personalChannel: string | null) {
    const wsState = useWsStore((s) => s.wsState);
    const channels = useWsStore((s) => s.channels);

    // 拼字符串作 effect 依赖，避免数组引用每次 re-render 都不稳
    const cfNamesKey = useMemo(
        () => channels.map((c) => c.cfChannel).filter(Boolean).join(','),
        [channels],
    );

    useEffect(() => {
        if (wsState !== WS_STATE_CONNECTED) return;
        const cfNames = cfNamesKey ? cfNamesKey.split(',') : [];
        const all = personalChannel ? [...cfNames, personalChannel] : cfNames;
        if (all.length === 0) return;

        subscribeAll(all);

        const store = useWsStore.getState();
        const unsubs: (() => void)[] = [];

        // cfChannel → channelId 映射（用于 DB 写入）
        const cfToChannelId = new Map<string, number>();
        for (const ch of store.channels) {
            if (ch.cfChannel) cfToChannelId.set(ch.cfChannel, ch.id);
        }

        // 每个频道注册中央 onChannelMessage handler
        for (const name of cfNames) {
            const unsub = onChannelMessage(name, (ctx) => {
                const data = (ctx.data ?? {}) as Record<string, unknown>;
                const msgType = data.type as number;
                const channelId = cfToChannelId.get(name);

                // 可展示消息 → 更新 lastMessages + 写入 DB
                if (DISPLAY_TYPES.has(msgType)) {
                    const msgItem = {
                        type: msgType,
                        cid: (data.cid as number) ?? 0,
                        pts: (data.pts as number) ?? 0,
                        from: data.from as string | undefined,
                        data: data.data as Record<string, unknown> | undefined,
                        views: (data.views as number) ?? 0,
                        ts: (data.ts as number) ?? Date.now(),
                    };
                    store.setLastMessage(name, msgItem);
                    if (channelId) {
                        onWsMessage(channelId, name, msgItem).catch(() => {});
                    }
                }

                // 副作用消息（礼包状态变更 / 反应 / 删除）→ 同步到 DB
                if (channelId) {
                    const inner = (data.data as Record<string, unknown>) ?? {};
                    const handler = SIDE_EFFECT_HANDLERS[msgType];
                    if (handler) handler({ channelId, inner });
                }

                if (__DEV__) {
                    store.pushChannelMessage({ id: 0, channel: name, data: ctx.data, timestamp: Date.now() });
                }
            });
            unsubs.push(unsub);
        }

        return () => unsubs.forEach((fn) => fn());
    }, [wsState, cfNamesKey, personalChannel]);

    return { cfNamesKey };
}
