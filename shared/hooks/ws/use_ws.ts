/**
 * 业务页面订阅 WS 推送的入口（纯函数风格）。
 *
 * - `useWs(cfChannel, handler)`：监听某一个频道；
 * - `usePersonalWs(handler)`：监听当前用户个人频道；
 * - `useAllChannelsWs(handler)`：监听已订阅的全部主频道（礼包/系统通知聚合用）。
 *
 * 内部用 ref 包装 handler，调用方不需要 useCallback，写起来无脑：
 *
 * ```ts
 * useWs(cfChannel, (raw) => {
 *   if (Number(raw.type) === WsMsgType.NewRedPacket) ...
 * });
 * ```
 */
import { useEffect, useRef } from 'react';

import { onChannelMessage } from '@/service/centrifugo'; // Centrifugo 客户端封装
import { useWsConnection, useWsStore } from './ws_store'; // 连接态 / 个人频道名

type WsHandler = (data: Record<string, unknown>) => void;
type WsChannelHandler = (cfChannel: string, data: Record<string, unknown>) => void;

/** 监听单个 cf 频道：连上 + 频道名非空才生效；卸载/换频道自动取消 */
export function useWs(cfChannel: string | null | undefined, handler: WsHandler) {
  const { connected } = useWsConnection();
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!connected || !cfChannel) return;
    return onChannelMessage(cfChannel, (ctx) => {
      const raw = (ctx.data ?? {}) as Record<string, unknown>;
      handlerRef.current(raw);
    });
  }, [connected, cfChannel]);
}

/** 监听当前用户个人频道（uid 缺失时不会订阅） */
export function usePersonalWs(handler: WsHandler) {
  const personalChannel = useWsStore((s) => s.personalChannel);
  useWs(personalChannel, handler);
}

/** 监听已订阅的全部主频道；handler 第一参为 cfChannel 名，便于回查频道元信息 */
export function useAllChannelsWs(handler: WsChannelHandler) {
  const { connected } = useWsConnection();
  const channels = useWsStore((s) => s.channels);
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!connected || channels.length === 0) return;
    const unsubs = channels
      .map((ch) => ch.cfChannel)
      .filter(Boolean)
      .map((name) =>
        onChannelMessage(name, (ctx) =>
          handlerRef.current(name, (ctx.data ?? {}) as Record<string, unknown>),
        ),
      );
    return () => unsubs.forEach((fn) => fn());
  }, [connected, channels]);
}
