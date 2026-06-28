import type { ChannelMsgItem } from './channel';

/** 对话类型：1频道 2群组 3私聊 */
export type DialogPeerType = 1 | 2 | 3;

/** 会话列表项（与后端 dto.DialogItem 对应） */
export interface DialogItem {
  peerType: DialogPeerType;
  peerId: number;
  name: string;
  icon: string;
  /** Centrifugo 频道标识（用于 WS 订阅） */
  cfChannel: string;
  pinned: boolean;
  muted: boolean;
  unreadCount: number;
  lastMsg?: ChannelMsgItem | null;
  /** 频道类型：1礼包 2闲聊（仅 peerType=1 时有值） */
  channelType?: number;
  /** 关联游戏平台 ns（仅频道，0 表示无关联平台） */
  ns?: number;
  /** 频道描述 */
  description?: string;
  /** 频道排序权重（仅频道，越小越靠前；DM 无此字段） */
  sort?: number;
}

/** 会话列表接口响应 */
export interface DialogListResponse {
  list: DialogItem[];
}

/** DialogRow 组件 props（纯 UI 行组件，零 Hook） */
export interface DialogRowProps {
  dialog: DialogItem;
  /** 主题强调色 */
  primaryColor: string;
  /** 主文字颜色 */
  textColor: string;
  /** 次要文字颜色 */
  textSecondaryColor: string;
  /** 格式化后的消息时间文案（由父级预计算） */
  timeText: string;
  /** 最后消息预览文案（由父级预计算） */
  lastMsgPreview: string;
}
