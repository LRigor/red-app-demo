import { WsMsgType } from '@/shared/types/ws_message';

import type { ChannelMessagesSetter } from '@/shared/types/channel';
import type { RankItem } from './types';
import type { ChannelMessage } from '@/shared/types/ws_message';

/** 处理礼包被领取的 WS 推送：同步更新房间消息里的礼包领取进度。 */
export function tryHandleRedPacketGrabbed(setMessages: ChannelMessagesSetter, msg: ChannelMessage): boolean {
  if (msg.type !== WsMsgType.RedPacketGrabbed) return false;
  const data = msg.raw.data as Record<string, unknown> | undefined;
  if (!data?.packet_id) return true;

  const rid = Number(data.packet_id);
  const delta = Number(data.grab_count ?? 1);
  const remaining = data.remaining != null ? Number(data.remaining) : undefined;
  const rank = Array.isArray(data.rank) ? data.rank as RankItem[] : undefined;

  setMessages((prev) => {
    const idx = prev.findIndex((m) => {
      if (m.type !== WsMsgType.NewRedPacket) return false;
      const rp = m.raw.data as Record<string, unknown> | undefined;
      return rp && Number(rp.red_id) === rid;
    });
    if (idx === -1) return prev;
    const m = prev[idx];
    const rp = m.raw.data as Record<string, unknown>;
    const totalCount = Number(rp.total_count ?? 0);
    const claimed = remaining !== undefined && totalCount > 0
      ? totalCount - remaining
      : Number(rp.claimed_count ?? 0) + delta;
    const updated: Record<string, unknown> = { ...rp, claimed_count: claimed, rank };
    if ((remaining !== undefined && remaining <= 0) || (totalCount > 0 && claimed >= totalCount)) updated.status = 1;
    const next = prev.slice();
    next[idx] = { ...m, raw: { ...m.raw, data: updated } };
    return next;
  });
  return true;
}

/** 处理礼包删除的 WS 推送：从房间消息列表移除对应礼包卡片。 */
export function tryHandleRedPacketDeleted(setMessages: ChannelMessagesSetter, msg: ChannelMessage): boolean {
  if (msg.type !== WsMsgType.DeleteRedPacket) return false;
  const data = msg.raw.data as Record<string, unknown> | undefined;
  if (!data?.red_id) return true;

  const rid = Number(data.red_id);
  setMessages((prev) => {
    const next = prev.filter((m) => {
      if (m.type !== WsMsgType.NewRedPacket) return true;
      const rp = m.raw.data as Record<string, unknown> | undefined;
      return Number(rp?.red_id) !== rid;
    });
    return next.length === prev.length ? prev : next;
  });
  return true;
}
