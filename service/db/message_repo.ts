/**
 * MessageRepository — 消息数据的 CRUD 操作 + 响应式通知。
 *
 * 参考 TG Android 的 MessagesStorage：
 * - getMessages()：从 DB 分页查询（按 pts 倒序）
 * - upsertMessages()：批量写入（事务内，WS/HTTP 数据统一入口）
 * - updateSyncState()：更新同步进度（newest_pts / oldest_pts）
 * - subscribeChannel()：按频道粒度订阅 DB 变更，用于驱动 UI 自动刷新
 */
import { getDb, isDbAvailable } from './index';

import type { ChannelMsgItem } from '@/shared/types/channel';

// ── EventEmitter：按频道粒度的 DB 变更通知 + 版本号（供 useSyncExternalStore） ──

const _channelListeners = new Map<number, Set<() => void>>();
const _channelVersions = new Map<number, number>();

/** 获取频道当前版本号（每次 DB 写入递增，用于 useSyncExternalStore 的 getSnapshot） */
export function getChannelVersion(channelId: number): number {
  return _channelVersions.get(channelId) ?? 0;
}

function notifyChannel(channelId: number): void {
  _channelVersions.set(channelId, (getChannelVersion(channelId)) + 1);
  _channelListeners.get(channelId)?.forEach((cb) => cb());
}

/** 订阅某频道的消息变更，返回取消函数 */
export function subscribeChannel(channelId: number, cb: () => void): () => void {
  if (!_channelListeners.has(channelId)) _channelListeners.set(channelId, new Set());
  _channelListeners.get(channelId)!.add(cb);
  return () => { _channelListeners.get(channelId)?.delete(cb); };
}

/** DB 行 → ChannelMsgItem */
function rowToMsgItem(row: Record<string, unknown>): ChannelMsgItem {
  return {
    type: (row.type as number) ?? 0,
    cid: (row.channel_id as number) ?? 0,
    pts: (row.pts as number) ?? 0,
    from: (row.sender as string) ?? undefined,
    data: row.raw_json ? JSON.parse(row.raw_json as string)?.data : undefined,
    views: (row.views as number) ?? 0,
    reactions: row.reactions ? JSON.parse(row.reactions as string) : undefined,
    ts: (row.created_at as number) ?? 0,
  };
}

/** 查询频道消息（按 pts 升序，正序排列） */
export async function getMessages(
  channelId: number,
  limit: number,
  beforePts?: number,
): Promise<ChannelMsgItem[]> {
  if (!isDbAvailable()) return [];
  const db = getDb();
  let rows: Record<string, unknown>[];

  if (beforePts && beforePts > 0) {
    rows = await db.getAllAsync(
      `SELECT * FROM messages WHERE channel_id = ? AND pts < ? ORDER BY pts DESC LIMIT ?`,
      [channelId, beforePts, limit],
    );
  } else {
    rows = await db.getAllAsync(
      `SELECT * FROM messages WHERE channel_id = ? ORDER BY pts DESC LIMIT ?`,
      [channelId, limit],
    );
  }

  // DB 查询是 DESC，翻转为 ASC（正序：旧→新）
  return rows.reverse().map(rowToMsgItem);
}

/** 查询频道最新的一条消息（用于 dialog lastMsg） */
export async function getLatestMessage(channelId: number): Promise<ChannelMsgItem | null> {
  if (!isDbAvailable()) return null;
  const db = getDb();
  const row = await db.getFirstAsync(
    `SELECT * FROM messages WHERE channel_id = ? ORDER BY pts DESC LIMIT 1`,
    [channelId],
  ) as Record<string, unknown> | null;
  return row ? rowToMsgItem(row) : null;
}

/** 批量 upsert 消息（事务内执行，性能关键路径） */
export async function upsertMessages(
  channelId: number,
  cfChannel: string,
  items: ChannelMsgItem[],
): Promise<void> {
  if (items.length === 0 || !isDbAvailable()) return;
  const db = getDb();

  await db.withTransactionAsync(async () => {
    const stmt = await db.prepareAsync(
      `INSERT OR REPLACE INTO messages (id, channel_id, cf_channel, type, sender, content, raw_json, pts, views, reactions, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    try {
      for (const item of items) {
        // 主键必须带 channelId 前缀：后端 pts 是 per-channel 递增（Redis key pts:%d），
        // 不同频道完全可能撞同一个 pts。如果裸用 pts 作 id，INSERT OR REPLACE 会把
        // 另一个频道的同 pts 消息整行覆盖（连 channel_id 字段一起），导致当前频道
        // 查询时整条消息凭空消失（典型现象：web 看得到的红包，安卓 always 看不到）。
        let id: string;
        if (item.pts && item.pts > 0) {
          id = `${channelId}_${item.pts}`;
        } else if (item.type === 10 && item.data?.red_id) {
          // 礼包消息用 red_id 去重（防止双路径推送导致同一礼包写入两行）
          id = `red_${channelId}_${item.data.red_id}`;
        } else {
          id = `${channelId}_ts_${item.ts}`;
        }

        // 红包消息重新推送时（同 red_id 新 pts），先删除旧行再插入，防止重复
        if (item.type === 10 && item.data?.red_id && item.pts && item.pts > 0) {
          await db.runAsync(
            `DELETE FROM messages WHERE channel_id = ? AND type = 10 AND id != ? AND raw_json LIKE ?`,
            [channelId, id, `%"red_id":${item.data.red_id}%`],
          );
        }
        const text = item.data?.text ? String(item.data.text) : null;
        const rawJson = JSON.stringify(item);
        const reactions = item.reactions ? JSON.stringify(item.reactions) : null;

        await stmt.executeAsync([
          id, channelId, cfChannel, item.type,
          item.from ?? null, text, rawJson, item.pts,
          item.views ?? 0, reactions, item.ts, Date.now(),
        ]);
      }
    } finally {
      await stmt.finalizeAsync();
    }
  });

  // 更新同步状态
  await updateSyncState(channelId, cfChannel, items);

  // 通知订阅者：该频道消息已变更
  notifyChannel(channelId);
}

/** 更新频道同步状态（newest_pts / oldest_pts） */
async function updateSyncState(channelId: number, cfChannel: string, items: ChannelMsgItem[]): Promise<void> {
  if (items.length === 0 || !isDbAvailable()) return;
  const db = getDb();

  const ptsValues = items.map((i) => i.pts).filter((p) => p > 0);
  if (ptsValues.length === 0) return;

  const maxPts = Math.max(...ptsValues);
  const minPts = Math.min(...ptsValues);

  await db.runAsync(
    `INSERT INTO sync_state (channel_id, cf_channel, last_sync_at, newest_pts, oldest_pts, has_more_history)
     VALUES (?, ?, ?, ?, ?, 1)
     ON CONFLICT(channel_id) DO UPDATE SET
       cf_channel = excluded.cf_channel,
       last_sync_at = excluded.last_sync_at,
       newest_pts = MAX(sync_state.newest_pts, excluded.newest_pts),
       oldest_pts = MIN(sync_state.oldest_pts, excluded.oldest_pts)`,
    [channelId, cfChannel, Date.now(), maxPts, minPts],
  );
}

/** 获取频道同步状态 */
export async function getSyncState(channelId: number): Promise<{
  newestPts: number;
  oldestPts: number;
  hasMore: boolean;
  lastSyncAt: number;
} | null> {
  if (!isDbAvailable()) return null;
  const db = getDb();
  const row = await db.getFirstAsync(
    `SELECT * FROM sync_state WHERE channel_id = ?`,
    [channelId],
  ) as Record<string, unknown> | null;

  if (!row) return null;
  return {
    newestPts: (row.newest_pts as number) ?? 0,
    oldestPts: (row.oldest_pts as number) ?? 0,
    hasMore: ((row.has_more_history as number) ?? 1) === 1,
    lastSyncAt: (row.last_sync_at as number) ?? 0,
  };
}

/** 标记频道已无更早历史 */
export async function markNoMoreHistory(channelId: number): Promise<void> {
  if (!isDbAvailable()) return;
  const db = getDb();
  await db.runAsync(
    `UPDATE sync_state SET has_more_history = 0 WHERE channel_id = ?`,
    [channelId],
  );
}

/**
 * 更新 DB 中礼包消息的领取进度（claimed_count / status / rank）。
 * 由 WS RedPacketGrabbed 推送触发，确保 Native 端 DB-first 架构下状态不丢失。
 *
 * @param remaining  服务端返回的剩余数量（有的话用它算 absolute claimed）
 * @param grabDelta  本次领取数量（remaining 缺失时回退为 delta 模式）
 */
export async function updateRedPacketGrabbed(
  channelId: number,
  redId: number,
  remaining: number | undefined,
  grabDelta: number,
  rank?: unknown[],
): Promise<void> {
  if (!isDbAvailable()) return;
  const db = getDb();

  const row = await db.getFirstAsync(
    `SELECT id, raw_json FROM messages WHERE channel_id = ? AND type = 10 AND raw_json LIKE ?`,
    [channelId, `%"red_id":${redId}%`],
  ) as { id: string; raw_json: string } | null;
  if (!row) return;

  try {
    const parsed = JSON.parse(row.raw_json);
    if (!parsed.data) return;

    const totalCount = Number(parsed.data.total_count ?? 0);
    const prevClaimed = Number(parsed.data.claimed_count ?? 0);
    const claimed = remaining !== undefined && totalCount > 0
      ? totalCount - remaining
      : prevClaimed + grabDelta;

    parsed.data.claimed_count = claimed;
    if (rank) parsed.data.rank = rank;
    if ((remaining !== undefined && remaining <= 0) || (totalCount > 0 && claimed >= totalCount)) {
      parsed.data.status = 1;
    }

    await db.runAsync(
      `UPDATE messages SET raw_json = ?, updated_at = ? WHERE id = ? AND channel_id = ?`,
      [JSON.stringify(parsed), Date.now(), row.id, channelId],
    );
    notifyChannel(channelId);
  } catch (e) {
    console.warn('[MessageRepo] updateRedPacketGrabbed 失败:', e);
  }
}

/** 删除 DB 中指定礼包消息（由 WS DeleteRedPacket 推送触发） */
export async function deleteRedPacketMessage(channelId: number, redId: number): Promise<void> {
  if (!isDbAvailable()) return;
  const db = getDb();

  const result = await db.runAsync(
    `DELETE FROM messages WHERE channel_id = ? AND type = 10 AND raw_json LIKE ?`,
    [channelId, `%"red_id":${redId}%`],
  );
  if (result.changes > 0) notifyChannel(channelId);
}

/** 更新消息的表情反应（由 WS ReactionUpdate 推送触发） */
export async function updateMessageReactions(
  channelId: number,
  pts: number,
  reactions: { emoji: string; count: number }[],
): Promise<void> {
  if (!isDbAvailable()) return;
  const db = getDb();

  const result = await db.runAsync(
    `UPDATE messages SET reactions = ?, updated_at = ? WHERE channel_id = ? AND pts = ?`,
    [JSON.stringify(reactions), Date.now(), channelId, pts],
  );
  if (result.changes > 0) notifyChannel(channelId);
}

/** 获取频道消息总数（用于清理策略） */
export async function getMessageCount(channelId: number): Promise<number> {
  if (!isDbAvailable()) return 0;
  const db = getDb();
  const row = await db.getFirstAsync(
    `SELECT COUNT(*) as count FROM messages WHERE channel_id = ?`,
    [channelId],
  ) as { count: number } | null;
  return row?.count ?? 0;
}

/** 清理频道旧消息（保留最近 N 条） */
export async function pruneMessages(channelId: number, keepCount: number): Promise<void> {
  if (!isDbAvailable()) return;
  const db = getDb();
  await db.runAsync(
    `DELETE FROM messages WHERE channel_id = ? AND pts NOT IN (
       SELECT pts FROM messages WHERE channel_id = ? ORDER BY pts DESC LIMIT ?
     )`,
    [channelId, channelId, keepCount],
  );
}
