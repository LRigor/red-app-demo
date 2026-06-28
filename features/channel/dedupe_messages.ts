import { type ChannelMessage, WsMsgType } from '@/shared/types/ws_message';

/** 从礼包消息 raw 中解析 red_id，无效时返回 null */
function getRedId(msg: ChannelMessage): number | null {
  if (msg.type !== WsMsgType.NewRedPacket) return null;
  const raw = (msg.raw.data as Record<string, unknown> | undefined)?.red_id;
  const rid = Number(raw);
  return Number.isFinite(rid) && rid > 0 ? rid : null;
}

/**
 * 同 red_id 的礼包消息只保留 pts（ChannelMessage.id）最大的一条。
 * 用于防御后台重复 Push 导致的历史消息多条记录。
 */
export function dedupeRedPacketMessages(messages: ChannelMessage[]): ChannelMessage[] {
  const bestPtsByRedId = new Map<number, number>();
  for (const m of messages) {
    const rid = getRedId(m);
    if (rid == null) continue;
    const prev = bestPtsByRedId.get(rid);
    if (prev == null || m.id > prev) bestPtsByRedId.set(rid, m.id);
  }
  if (bestPtsByRedId.size === 0) return messages;
  return messages.filter((m) => {
    const rid = getRedId(m);
    if (rid == null) return true;
    const best = bestPtsByRedId.get(rid);
    return best == null || m.id === best;
  });
}
