export type PublicationContext = {
  channel?: string;
  data?: unknown;
  offset?: number;
};

export type JoinLeaveContext = {
  client?: string;
  user?: string;
};

export type MessageHandler = (ctx: PublicationContext) => void;
export type JoinLeaveHandler = (ctx: JoinLeaveContext) => void;

export interface ConnectCallbacks {
  onConnected?: () => void;
  onDisconnected?: () => void;
  onConnecting?: () => void;
  onError?: (msg: string) => void;
}

export interface WsTokenResult {
  token: string;
  wsUrl: string;
}

export interface WsTokenResponse {
  token: string;
  wsUrl: string;
  personalChannel?: string;
}

export const WsMsgType = {
  Chat: 1,
  NewRedPacket: 10,
  RedPacketGrabbed: 11,
  RedPacketDone: 12,
  DeleteRedPacket: 13,
  ReactionUpdate: 20,
  Notification: 30,
  SystemNotice: 90,
} as const;

export type WsMsgTypeValue = (typeof WsMsgType)[keyof typeof WsMsgType];

export interface WsMessage {
  type: WsMsgTypeValue;
  from?: string;
  data?: Record<string, unknown>;
  ts: number;
}

export interface WsMsgChatData {
  text: string;
  avatar?: string;
}

export interface ConfigButton {
  url: string;
  text: string;
}

export interface RedPacketConfig {
  images?: string[];
  start_btns?: ConfigButton[][];
  end_btns?: ConfigButton[][];
  [key: string]: any;
}

export type RedPacketSkin =
  | 'default'
  | 'tg'
  | 'rare_azure'
  | 'legacy_jade'
  | 'unique_void'
  | 'ancient_flame'
  | 'primal_aurora'
  | 'mythic_cosmos'
  | 'luxury_noir';

export interface WsMsgNewRedPacketData {
  red_id: number;
  title: string | Record<string, string>;
  description?: string | Record<string, string>;
  remark: string | Record<string, string>;
  total_count: number;
  claimed_count: number;
  status: number;
  skin?: RedPacketSkin;
  config?: RedPacketConfig;
  rank?: import('@/shared/types/red_packet').RankItem[];
}

export interface Reaction {
  emoji: string;
  count: number;
}

export interface ChannelMessage {
  id: number;
  type: WsMsgTypeValue;
  from: string;
  ts: number;
  views?: number;
  reactions?: Reaction[];
  raw: Record<string, unknown>;
}

export function parseChannelMessage(
  raw: Record<string, unknown>,
  fallbackId: number,
): ChannelMessage {
  const type = (raw.type as WsMsgTypeValue) ?? WsMsgType.Chat;
  const from = String(raw.from ?? '');
  const ts = (raw.ts as number) ?? Date.now();
  const ptsVal = raw.pts ?? (raw.data as { pts?: unknown } | undefined)?.pts;
  const pts = typeof ptsVal === 'number' ? ptsVal : typeof ptsVal === 'string' ? Number(ptsVal) : NaN;
  const id = Number.isFinite(pts) && pts > 0 ? pts : fallbackId;
  const views = (raw.views as number) ?? undefined;
  const reactionsRoot = raw.reactions as Reaction[] | undefined;
  const reactionsNested = (raw.data as { reactions?: Reaction[] } | undefined)?.reactions;
  const reactions = reactionsRoot ?? reactionsNested ?? undefined;

  return { id, type, from, ts, views, reactions, raw };
}

export function getChatText(msg: ChannelMessage): string {
  if (msg.type === WsMsgType.Chat) {
    const data = msg.raw.data as Record<string, unknown> | undefined;
    if (data?.text) return String(data.text);
    if (msg.raw.text) return String(msg.raw.text);
  }
  return '';
}

export function getRedPacketData(
  msg: ChannelMessage,
): WsMsgNewRedPacketData | null {
  if (msg.type !== WsMsgType.NewRedPacket) return null;
  const data = msg.raw.data as WsMsgNewRedPacketData | undefined;
  return data ?? null;
}

