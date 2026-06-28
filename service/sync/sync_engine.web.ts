/**
 * SyncEngine Web 桩 — Web 端无 SQLite，同步操作直接走网络（不缓存到 DB）。
 */
import { fetchChannelMessages } from '@/service/api/api_channel';

import type { ChannelMsgItem } from '@/shared/types/channel';

export async function syncChannel(): Promise<void> {}

export async function loadOlderMessages(
  channelId: number,
  cfChannel: string,
  beforePts: number,
  pageSize: number = 30,
): Promise<{ hasMore: boolean }> {
  try {
    const items = await fetchChannelMessages(channelId, pageSize, beforePts);
    return { hasMore: items.length >= pageSize };
  } catch {
    return { hasMore: true };
  }
}

export async function syncDialogs(): Promise<void> {}
export async function onWsMessage(): Promise<void> {}
export async function onReconnect(): Promise<void> {}
export async function pruneAllChannels(): Promise<void> {}
