/**
 * useWsBootstrap — WS 全局生命周期（在 `app/_layout.tsx` 调一次）。
 *
 * 职责由以下子 hook 分担：
 *  - useWsConnect：登录态变化 → 建连 / 断连
 *  - useWsSubscribe：已连接 → 批量订阅 + 中央消息分发
 *  - useWsPresence：在线人数追踪（join/leave 增量缓冲 + 定时 flush）
 *  - useWsSync：TG DB-first 同步（首连 syncDialogs / 重连 onReconnect）
 *
 * 业务层若想监听某频道，请用 `useWs` / `usePersonalWs` / `useAllChannelsWs`。
 */
import { useWsConnect } from './use_ws_connect';
import { useWsPresence } from './use_ws_presence';
import { useWsSubscribe } from './use_ws_subscribe';
import { useWsSync } from './use_ws_sync';

export function useWsBootstrap() {
    const { personalChannel } = useWsConnect();
    const { cfNamesKey } = useWsSubscribe(personalChannel);
    useWsPresence(cfNamesKey);
    useWsSync();
}
