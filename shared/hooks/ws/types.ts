import type { CfChannelEvent, Channel, ChannelMsgItem, WsState } from '@/shared/types/channel';

/**
 * WS 全局状态 — TG 风格集中式数据层。
 *
 * 所有 WS 推送由 `useWsBootstrap`（根级一次）集中处理后写入 Store，
 * 业务组件只通过 selector 读取，不直接注册 WS handler。
 */
export interface WsStore {
  wsState: WsState;
  personalChannel: string | null;
  reconnect: () => Promise<void>;

  channels: Channel[];
  channelsLoading: boolean;
  channelsError: string | null;
  channelMessages: CfChannelEvent[];

  /** TG 风格：每个频道的最后一条可展示消息（由中央 WS handler 更新） */
  lastMessages: Record<string, ChannelMsgItem>;
  /** TG 风格：每个频道的在线人数（由中央 join/leave handler 批量更新） */
  presenceCounts: Record<string, number>;

  setWsState: (s: WsState) => void;
  setPersonalChannel: (ch: string | null) => void;
  setChannels: (list: Channel[]) => void;
  setChannelsLoading: (v: boolean) => void;
  setChannelsError: (e: string | null) => void;
  pushChannelMessage: (msg: CfChannelEvent) => void;
  setReconnect: (fn: () => Promise<void>) => void;
  /** 更新单个频道的最后消息（去重：相同 pts+type 跳过） */
  setLastMessage: (cfChannel: string, msg: ChannelMsgItem) => void;
  /** 批量设置 presence（初始拉取） */
  setPresenceCounts: (counts: Record<string, number>) => void;
  /** 批量增量更新 presence（节流 flush） */
  adjustPresence: (deltas: Record<string, number>) => void;
}
