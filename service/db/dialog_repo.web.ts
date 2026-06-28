/**
 * DialogRepository Web 桩 — Web 端无 SQLite，所有操作返回空/跳过。
 */
import type { ChannelMsgItem } from '@/shared/types/channel';
import type { DialogItem } from '@/shared/types/dialog';

export function subscribeDialogs(_cb: () => void): () => void { return () => {}; }
export async function getDialogs(): Promise<DialogItem[]> { return []; }
export async function getDialogByCf(): Promise<DialogItem | null> { return null; }
export async function upsertDialogs(): Promise<void> {}
export async function updateDialogLastMsg(): Promise<void> {}
export async function updateUnreadCount(): Promise<void> {}
export async function incrementUnread(): Promise<void> {}
