/** Web 端通知 repo 桩 — 所有操作为空实现 */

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

export function upsertNotifications(_items: NotificationRow[]): void {}
export function getNotifications(_page: number, _pageSize: number) { return { list: [] as NotificationRow[], total: 0 }; }
export function markNotificationRead(_id: string): void {}
export function markAllNotificationsRead(): void {}
export function deleteNotification(_id: string): void {}
export function clearNotifications(): void {}
export function getUnreadCount(): number { return 0; }
export function getNotificationCount(): number { return 0; }
