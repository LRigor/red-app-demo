/**
 * useWsConnect — WS 连接生命周期管理。
 *
 * 职责：
 *  - 登录态变化 → 建连 / 断连
 *  - 派生个人频道名 → 同步进 store
 *  - 暴露 doConnect 供外部重连按钮 / 下拉刷新使用
 */
import { useCallback, useEffect, useMemo, useRef } from 'react';

import { fetchWsToken } from '@/service/api/api_ws';
import { connect, disconnect } from '@/service/centrifugo';
import { onActiveRootChange } from '@/service/endpoints/active_root';
import { APP_CONFIG } from '@/shared/consts/config';
import { WS_STATE_CONNECTED, WS_STATE_CONNECTING, WS_STATE_DISCONNECTED, WS_STATE_IDLE } from '@/shared/consts/ws';
import { useUser } from '@/shared/hooks/use_user';
import { useWsStore } from './ws_store';

function buildPersonalChannel(uid: number | undefined): string | null {
    return uid ? `${APP_CONFIG.cfPrefix}:user:${uid}` : null;
}

export function useWsConnect() {
    const { token, user, isLoggedOut } = useUser();
    const userId = user?.id;

    const cancelRef = useRef(false);

    // 派生个人频道名 → 同步进 store（供 usePersonalWs 等读取）
    const personalChannel = useMemo(() => buildPersonalChannel(userId), [userId]);
    useEffect(() => {
        useWsStore.getState().setPersonalChannel(personalChannel);
    }, [personalChannel]);

    // 建连：拿 token → connect → 状态回调写入 store
    const doConnect = useCallback(async () => {
        const setWsState = useWsStore.getState().setWsState;
        cancelRef.current = false;
        try {
            setWsState(WS_STATE_CONNECTING);
            const res = await fetchWsToken();
            if (cancelRef.current) return;
            connect(res.token, res.wsUrl, {
                onConnecting: () => { if (!cancelRef.current) setWsState(WS_STATE_CONNECTING); },
                onConnected: () => { if (!cancelRef.current) setWsState(WS_STATE_CONNECTED); },
                onDisconnected: () => { if (!cancelRef.current) setWsState(WS_STATE_DISCONNECTED); },
                onError: (msg) => console.warn('[WsConnect] 连接错误:', msg),
            });
        } catch (err) {
            if (cancelRef.current) return;
            setWsState(WS_STATE_DISCONNECTED);
            console.warn('[WsConnect] 建连失败:', err instanceof Error ? err.message : err);
        }
    }, []);

    // 注入全局 reconnect
    useEffect(() => {
        useWsStore.getState().setReconnect(doConnect);
    }, [doConnect]);

    // 登录态：登录建连，登出断连
    useEffect(() => {
        if (!token || isLoggedOut) {
            cancelRef.current = true;
            disconnect();
            useWsStore.getState().setWsState(WS_STATE_IDLE);
            return;
        }
        void doConnect();
    }, [token, isLoggedOut, doConnect]);

    // active root 切换 → 主动重连（保持 WS 跟随当前根域）
    // 仅在已登录状态生效；登出/未登录时 doConnect 内部会立即被 cancel
    useEffect(() => {
        if (!token || isLoggedOut) return;
        return onActiveRootChange((from, to, reason) => {
            console.warn(`[WsConnect] active root ${from} → ${to} (${reason}), 触发 WS 重连`);
            void doConnect();
        });
    }, [token, isLoggedOut, doConnect]);

    return { personalChannel };
}
