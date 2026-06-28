/**
 * notification_repo — 消息通知本地存储（Native 端）
 *
 * 将服务端推送的通知消息持久化到 SQLite，支持离线查看和分页。
 */
import { isDbAvailable, getDbSync } from './index';

export interface NotificationRow {
  id: string;
  type: number;
  sub_type: string;
  title: string;
  content: string;
  icon: string;
  is_read: number;
  raw_json: string;
  created_at: string;
}

/** 批量写入通知（INSERT OR REPLACE），API 拉取后调用 */
export function upsertNotifications(items: NotificationRow[]): void {
  if (!isDbAvailable() || items.length === 0) return;
  const db = getDbSync();
  if (!db) return;
  for (const item of items) {
    db.runSync(
      `INSERT OR REPLACE INTO notifications (id, type, sub_type, title, content, icon, is_read, raw_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [item.id, item.type, item.sub_type, item.title, item.content, item.icon, item.is_read, item.raw_json, item.created_at],
    );
  }
}

/** 分页查询通知（时间倒序） */
export function getNotifications(page: number, pageSize: number): { list: NotificationRow[]; total: number } {
  if (!isDbAvailable()) return { list: [], total: 0 };
  const db = getDbSync();
  if (!db) return { list: [], total: 0 };
  const countRow = db.getFirstSync<{ c: number }>('SELECT COUNT(*) as c FROM notifications');
  const total = countRow?.c ?? 0;
  const offset = (page - 1) * pageSize;
  const list = db.getAllSync<NotificationRow>(
    'SELECT * FROM notifications ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [pageSize, offset],
  ) ?? [];
  return { list, total };
}

/** 标记单条已读 */
export function markNotificationRead(id: string): void {
  if (!isDbAvailable()) return;
  const db = getDbSync();
  if (!db) return;
  db.runSync('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
}

/** 标记全部已读 */
export function markAllNotificationsRead(): void {
  if (!isDbAvailable()) return;
  const db = getDbSync();
  if (!db) return;
  db.runSync('UPDATE notifications SET is_read = 1 WHERE is_read = 0');
}

/** 删除单条 */
export function deleteNotification(id: string): void {
  if (!isDbAvailable()) return;
  const db = getDbSync();
  if (!db) return;
  db.runSync('DELETE FROM notifications WHERE id = ?', [id]);
}

/** 清空全部通知 */
export function clearNotifications(): void {
  if (!isDbAvailable()) return;
  const db = getDbSync();
  if (!db) return;
  db.runSync('DELETE FROM notifications');
}

/** 获取未读数 */
export function getUnreadCount(): number {
  if (!isDbAvailable()) return 0;
  const db = getDbSync();
  if (!db) return 0;
  const row = db.getFirstSync<{ c: number }>('SELECT COUNT(*) as c FROM notifications WHERE is_read = 0');
  return row?.c ?? 0;
}

/** 获取通知总数（存储用量页用） */
export function getNotificationCount(): number {
  if (!isDbAvailable()) return 0;
  const db = getDbSync();
  if (!db) return 0;
  const row = db.getFirstSync<{ c: number }>('SELECT COUNT(*) as c FROM notifications');
  return row?.c ?? 0;
}
