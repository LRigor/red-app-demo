/**
 * DialogRepository — 会话列表数据的 CRUD 操作 + 响应式通知。
 *
 * 参考 TG Android 的 MessagesStorage.getDialogs / putDialogs：
 * - getDialogs()：从 DB 查询会话列表（按 pinned + lastMsgAt 排序）
 * - upsertDialogs()：批量写入（HTTP 全量同步时使用）
 * - updateDialogLastMsg()：单条更新（WS 增量推送时使用）
 * - subscribeDialogs()：订阅会话列表变更，用于驱动 UI 自动刷新
 */
import { getDb, isDbAvailable } from './index';

import type { ChannelMsgItem } from '@/shared/types/channel';
import type { DialogItem } from '@/shared/types/dialog';

// ── EventEmitter：会话列表变更通知 ──

const _dialogListeners = new Set<() => void>();

function notifyDialogs(): void {
  _dialogListeners.forEach((cb) => cb());
}

/** 订阅会话列表变更，返回取消函数 */
export function subscribeDialogs(cb: () => void): () => void {
  _dialogListeners.add(cb);
  return () => { _dialogListeners.delete(cb); };
}

/** DB 行 → DialogItem */
function rowToDialog(row: Record<string, unknown>): DialogItem {
  const lastMsgJson = row.last_msg_json as string | null;
  return {
    peerType: (row.peer_type as 1 | 2 | 3) ?? 1,
    peerId: (row.peer_id as number) ?? 0,
    name: (row.name as string) ?? '',
    icon: (row.icon as string) ?? '',
    cfChannel: (row.cf_channel as string) ?? '',
    pinned: ((row.pinned as number) ?? 0) === 1,
    muted: ((row.muted as number) ?? 0) === 1,
    unreadCount: (row.unread_count as number) ?? 0,
    lastMsg: lastMsgJson ? JSON.parse(lastMsgJson) : null,
    channelType: (row.channel_type as number) ?? undefined,
    ns: (row.ns as number) ?? undefined,
    description: (row.description as string) ?? undefined,
    sort: (row.sort as number) ?? undefined,
  };
}

/**
 * 查询所有会话（与后端 logic/dialog.List 排序口径一致）：
 *   置顶在前 → 服务端下发的 sort 升序 → peer_id 升序
 *
 * 之所以不按 last_msg_at 排序：主页要表达「运营配置的排序」而非「按最新消息冒泡」，
 * 否则有人在某频道发一条消息，就会把该频道顶到最上方，破坏运营排版。
 */
export async function getDialogs(): Promise<DialogItem[]> {
  if (!isDbAvailable()) return [];
  const db = getDb();
  const rows = await db.getAllAsync(
    `SELECT * FROM dialogs ORDER BY pinned DESC, sort ASC, peer_id ASC`,
  );
  return (rows as Record<string, unknown>[]).map(rowToDialog);
}

/** 按 cfChannel 查询单个会话 */
export async function getDialogByCf(cfChannel: string): Promise<DialogItem | null> {
  if (!isDbAvailable()) return null;
  const db = getDb();
  const row = await db.getFirstAsync(
    `SELECT * FROM dialogs WHERE cf_channel = ?`,
    [cfChannel],
  ) as Record<string, unknown> | null;
  return row ? rowToDialog(row) : null;
}

/** 批量 upsert 会话（HTTP 全量同步时使用，事务内执行） */
export async function upsertDialogs(items: DialogItem[]): Promise<void> {
  if (items.length === 0 || !isDbAvailable()) return;
  const db = getDb();

  await db.withTransactionAsync(async () => {
    const stmt = await db.prepareAsync(
      `INSERT OR REPLACE INTO dialogs
       (peer_type, peer_id, name, icon, cf_channel, channel_type, ns, description, sort,
        pinned, muted, unread_count, last_msg_json, last_msg_pts, last_msg_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    try {
      for (const d of items) {
        const lastMsgJson = d.lastMsg ? JSON.stringify(d.lastMsg) : null;
        await stmt.executeAsync([
          d.peerType, d.peerId, d.name, d.icon, d.cfChannel,
          d.channelType ?? null, d.ns ?? null, d.description ?? null, d.sort ?? 0,
          d.pinned ? 1 : 0, d.muted ? 1 : 0, d.unreadCount,
          lastMsgJson, d.lastMsg?.pts ?? null, d.lastMsg?.ts ?? null, Date.now(),
        ]);
      }
    } finally {
      await stmt.finalizeAsync();
    }
  });
  notifyDialogs();
}

/** 更新单个会话的最后消息（WS 增量推送） */
export async function updateDialogLastMsg(
  cfChannel: string,
  msg: ChannelMsgItem,
): Promise<void> {
  if (!isDbAvailable()) return;
  const db = getDb();
  const lastMsgJson = JSON.stringify(msg);
  await db.runAsync(
    `UPDATE dialogs SET
       last_msg_json = ?,
       last_msg_pts = ?,
       last_msg_at = ?,
       updated_at = ?
     WHERE cf_channel = ?`,
    [lastMsgJson, msg.pts, msg.ts, Date.now(), cfChannel],
  );
  notifyDialogs();
}

/** 更新未读计数 */
export async function updateUnreadCount(cfChannel: string, count: number): Promise<void> {
  if (!isDbAvailable()) return;
  const db = getDb();
  await db.runAsync(
    `UPDATE dialogs SET unread_count = ?, updated_at = ? WHERE cf_channel = ?`,
    [count, Date.now(), cfChannel],
  );
  notifyDialogs();
}

/** 增加未读计数（WS 收到新消息时 +1） */
export async function incrementUnread(cfChannel: string): Promise<void> {
  if (!isDbAvailable()) return;
  const db = getDb();
  await db.runAsync(
    `UPDATE dialogs SET unread_count = unread_count + 1, updated_at = ? WHERE cf_channel = ?`,
    [Date.now(), cfChannel],
  );
  notifyDialogs();
}
