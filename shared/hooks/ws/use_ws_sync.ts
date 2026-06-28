/**
 * useWsSync — TG DB-first 会话同步。
 *
 * 职责：
 *  - 首次连接 → syncDialogs() 拉取全量会话列表
 *  - 断线重连 → onReconnect() 补缺各频道缺失的消息
 */
import { useEffect, useRef } from 'react';

import { onReconnect, syncDialogs } from '@/service/sync/sync_engine';
import { WS_STATE_CONNECTED } from '@/shared/consts/ws';
import { useWsStore } from './ws_store';

export function useWsSync() {
    const wsState = useWsStore((s) => s.wsState);
    const hasConnectedOnceRef = useRef(false);

    useEffect(() => {
        if (wsState !== WS_STATE_CONNECTED) return;

        syncDialogs().catch((e) => console.warn('[WsSync] syncDialogs 失败:', e));

        if (hasConnectedOnceRef.current) {
            const store = useWsStore.getState();
            const channelInfos = store.channels
                .filter((ch) => ch.cfChannel)
                .map((ch) => ({ id: ch.id, cfChannel: ch.cfChannel }));
            onReconnect(channelInfos).catch((e) => console.warn('[WsSync] onReconnect 补缺失败:', e));
        }
        hasConnectedOnceRef.current = true;
    }, [wsState]);
}
