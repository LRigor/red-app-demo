/**
 * 频道在线人数：基于 Centrifugo Presence（初始人数 + join/leave 增量）。
 * 与消息列表解耦；仅依赖 `cfChannel` 与全局 WS 连接状态。
 */
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useState } from 'react';

import { getPresenceStats, onJoinLeave } from '@/service/centrifugo';
import { useWsConnection } from '@/shared/hooks/ws/ws_store';

/**
 * @param cfChannel 与房间绑定的 Centrifugo 频道名
 * @returns `onlineCount`：当前在线客户端数；断连或未订阅频道时为 0 或最后一次成功值
 */
export function usePresence(cfChannel: string) {
  const { connected } = useWsConnection();
  const isFocused = useIsFocused();
  const [onlineCount, setOnlineCount] = useState(0);

  useEffect(() => {
    if (!cfChannel || !connected || !isFocused) return;

    getPresenceStats(cfChannel)
      .then(({ numClients }) => setOnlineCount(numClients))
      .catch(() => {});

    return onJoinLeave(
      cfChannel,
      () => setOnlineCount((n) => n + 1),
      () => setOnlineCount((n) => Math.max(0, n - 1)),
    );
  }, [cfChannel, connected, isFocused]);

  return { onlineCount };
}
