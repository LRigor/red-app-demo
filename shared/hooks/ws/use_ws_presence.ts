/**
 * useWsPresence — 在线人数追踪。
 *
 * 职责：
 *  - 连接成功后拉取各频道初始 presence
 *  - 注册 join/leave handler，增量写入缓冲区
 *  - 每 2 秒 flush 增量到 Store
 */
import { useEffect, useRef } from 'react';

import { getPresenceStats, onJoinLeave } from '@/service/centrifugo';
import { WS_STATE_CONNECTED } from '@/shared/consts/ws';
import { useWsStore } from './ws_store';

const FLUSH_INTERVAL_MS = 2000;

export function useWsPresence(cfNamesKey: string) {
    const wsState = useWsStore((s) => s.wsState);
    const presenceDeltaRef = useRef<Record<string, number>>({});
    const flushTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        if (wsState !== WS_STATE_CONNECTED) return;
        const cfNames = cfNamesKey ? cfNamesKey.split(',') : [];
        if (cfNames.length === 0) return;

        const unsubs: (() => void)[] = [];

        // 注册 join/leave handler → 写入增量缓冲区
        for (const name of cfNames) {
            const unsub = onJoinLeave(
                name,
                () => { presenceDeltaRef.current[name] = (presenceDeltaRef.current[name] ?? 0) + 1; },
                () => { presenceDeltaRef.current[name] = (presenceDeltaRef.current[name] ?? 0) - 1; },
            );
            unsubs.push(unsub);
        }

        // 拉取初始 presence 数据
        Promise.all(
            cfNames.map(async (name) => {
                try {
                    const stats = await getPresenceStats(name);
                    return [name, stats.numClients] as const;
                } catch {
                    return [name, 0] as const;
                }
            }),
        ).then((results) => {
            const counts: Record<string, number> = {};
            for (const [name, count] of results) counts[name] = count;
            useWsStore.getState().setPresenceCounts(counts);
        });

        // 定时 flush 增量
        flushTimerRef.current = setInterval(() => {
            const delta = presenceDeltaRef.current;
            if (Object.keys(delta).length === 0) return;
            presenceDeltaRef.current = {};
            useWsStore.getState().adjustPresence(delta);
        }, FLUSH_INTERVAL_MS);

        return () => {
            unsubs.forEach((fn) => fn());
            if (flushTimerRef.current) { clearInterval(flushTimerRef.current); flushTimerRef.current = null; }
            presenceDeltaRef.current = {};
        };
    }, [wsState, cfNamesKey]);
}
