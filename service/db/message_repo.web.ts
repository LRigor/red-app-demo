/**
 * MessageRepository Web 桩 — Web 端无 SQLite，所有操作返回空/跳过。
 */
import type { ChannelMsgItem } from '@/shared/types/channel';

export function subscribeChannel(_channelId: number, _cb: () => void): () => void { return () => {}; }
export async function getMessages(): Promise<ChannelMsgItem[]> { return []; }
export async function getLatestMessage(): Promise<ChannelMsgItem | null> { return null; }
export async function upsertMessages(): Promise<void> {}
export async function getSyncState(): Promise<null> { return null; }
export async function markNoMoreHistory(): Promise<void> {}
export async function getMessageCount(): Promise<number> { return 0; }
export async function pruneMessages(): Promise<void> {}
export async function updateRedPacketGrabbed(): Promise<void> {}
export async function deleteRedPacketMessage(): Promise<void> {}
