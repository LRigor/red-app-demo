import type { Dispatch, SetStateAction } from "react";

import type { ChannelMessage } from "@/shared/types/ws_message"; // 房间内列表元素模型（HTTP 行转 ChannelMessage 后与 WS 一致）

/** 频道信息（与后端 dto.Channel 对应） */
export interface Channel {
  id: number;
  name: string;
  type: number;
  cfChannel: string;
  icon: string;
  description: string;
  /**
   * 频道所属游戏平台 ns（升级为平台唯一标识后，前端抢红包、绑定、加载频道配置等
   * 平台维度的操作均以此字段为准）。频道未关联具体游戏平台时为 0。
   */
  ns: number;
  /** 平台 slug（保留供「跳转到平台详情页」等场景使用） */
  platformSlug: string;
  sort: number;
  createdAt: string | null;
  /** 频道内最后一条可展示消息（由后端 ListChannel 附带返回） */
  lastMsg?: ChannelMsgItem | null;
  /**
   * 频道业务配置（JSON 字符串，由管理端编辑后下发）。
   * 各业务模块各取所需子节点，互不影响。当前已用：
   * - `show_guide`：布尔，是否弹出绑定引导视频（缺省默认 true）
   * - `guide`：抢包前绑定教程的视频 / 图片 / 「访问平台」外链（guide.link）
   * - `game_url`：按客户端分流的落地页（iOS/Web 优先 `h5`/`ios`，Android 优先 `安卓`）
   *   `{"show_guide":true,"guide":{...},"game_url":{"h5":"...","安卓":"..."}}`
   * 后端未返回 / 缺字段时各业务自行回退到自己的兜底常量（如 `consts/tutorial.ts`）。
   */
  config?: string | null;
}

/** 聊天消息展示模型 */
export interface ChatMessage {
  id: number;
  text: string;
  from: string;
  ts: number;
  avatar?: string;
  views?: number;
  reactions?: { emoji: string; count: number }[];
}

/** 表情反应计数（与 wsMessage.Reaction 同构） */
export interface ReactionItem {
  emoji: string;
  count: number;
}

/** 开发面板发送日志条目 */
export interface SentLog {
  id: number;
  time: string;
  data: string;
}

/** Centrifugo 频道消息事件（由 WS 推送，原始格式） */
export interface CfChannelEvent {
  id: number;
  channel: string;
  data: unknown;
  timestamp: number;
}

/** WebSocket 连接状态（字面量与 `consts/ws` 中 `WS_STATE_*` 保持一致） */
export type WsState = "idle" | "connecting" | "connected" | "disconnected";

/* ── API 响应类型 ── */

/** 频道列表接口响应 */
export interface ChannelListResponse {
  list: Channel[];
}

/** 频道历史消息接口响应 */
export interface ChannelMessagesResponse {
  list: ChannelMsgItem[];
}

/** 表情反应切换接口响应 */
export interface ToggleReactionResponse {
  reactions: { emoji: string; count: number }[];
}

/** 频道消息（与后端 dto.ChannelMsg 对应，格式同 WsMessage） */
export interface ChannelMsgItem {
  type: number;
  cid: number;
  pts: number;
  from?: string;
  data?: Record<string, unknown>;
  views?: number;
  reactions?: { emoji: string; count: number }[];
  ts: number;
}

/** 频道消息列表 setter；礼包/表情等业务分支通过它更新房间消息（与 useState 的 setter 一致）。 */
export type ChannelMessagesSetter = Dispatch<SetStateAction<ChannelMessage[]>>;
