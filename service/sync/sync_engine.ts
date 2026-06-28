/**
 * SyncEngine — TG 风格同步引擎。
 *
 * 参考 Telegram Android 的 MessagesController：
 * - syncChannel()：进入频道时调用，先查 sync_state 再决定增量/全量拉取
 * - syncDialogs()：启动时/下拉刷新时调用，全量同步会话列表
 * - onWsMessage()：WS 增量推送 → 写入 DB
 * - onReconnect()：断线重连后自动补缺
 *
 * 核心原则：所有网络数据统一写入 SQLite，UI 只从 DB 读取。
 */
import { fetchChannelMessages } from '@/service/api/api_channel';
import { fetchDialogList } from '@/service/api/api_dialog';
import { upsertDialogs, updateDialogLastMsg } from '@/service/db/dialog_repo';
import { getSyncState, upsertMessages, markNoMoreHistory, getMessageCount, pruneMessages } from '@/service/db/message_repo';

import type { ChannelMsgItem } from '@/shared/types/channel';

/** 频道消息同步：先检查本地缓存，再决定增量或全量拉取（参考 TG getDifference） */
export async function syncChannel(
  channelId: number,
  cfChannel: string,
  pageSize: number = 30,
): Promise<void> {
  try {
    const state = await getSyncState(channelId);

    if (!state) {
      const items = await fetchChannelMessages(channelId, pageSize);
      if (items.length > 0) await upsertMessages(channelId, cfChannel, items);
      return;
    }

    // 有缓存：用 afterPts 做增量拉取，只获取比本地最新 pts 更新的消息
    const items = await fetchChannelMessages(channelId, pageSize, undefined, state.newestPts);
    if (items.length > 0) await upsertMessages(channelId, cfChannel, items);
  } catch (e) {
    console.warn('[SyncEngine] syncChannel 失败:', e);
  }
}

/** 加载更早的历史消息（上拉加载） */
export async function loadOlderMessages(
  channelId: number,
  cfChannel: string,
  beforePts: number,
  pageSize: number = 30,
): Promise<{ hasMore: boolean }> {
  try {
    const items = await fetchChannelMessages(channelId, pageSize, beforePts);
    if (items.length > 0) {
      await upsertMessages(channelId, cfChannel, items);
    }
    const hasMore = items.length >= pageSize;
    if (!hasMore) {
      await markNoMoreHistory(channelId);
    }
    return { hasMore };
  } catch (e) {
    console.warn('[SyncEngine] loadOlderMessages 失败:', e);
    return { hasMore: true };
  }
}

/** 会话列表同步：全量拉取 → 写入 DB */
export async function syncDialogs(): Promise<void> {
  try {
    const res = await fetchDialogList();
    const items = res.list ?? [];
    if (items.length > 0) {
      await upsertDialogs(items);
    }
  } catch (e) {
    console.warn('[SyncEngine] syncDialogs 失败:', e);
  }
}

/** WS 增量推送：单条消息写入 DB + 更新会话 lastMsg */
export async function onWsMessage(
  channelId: number,
  cfChannel: string,
  msg: ChannelMsgItem,
): Promise<void> {
  try {
    await upsertMessages(channelId, cfChannel, [msg]);
    await updateDialogLastMsg(cfChannel, msg);
  } catch (e) {
    console.warn('[SyncEngine] onWsMessage 写入 DB 失败:', e);
  }
}

/** 断线重连后：对所有已订阅频道补缺 */
export async function onReconnect(
  channels: { id: number; cfChannel: string }[],
  pageSize: number = 30,
): Promise<void> {
  const promises = channels.map((ch) => syncChannel(ch.id, ch.cfChannel, pageSize));
  await Promise.allSettled(promises);
  await syncDialogs();
}

/** 清理旧消息（每个频道保留最近 maxPerChannel 条） */
export async function pruneAllChannels(
  channelIds: number[],
  maxPerChannel: number = 500,
): Promise<void> {
  for (const cid of channelIds) {
    const count = await getMessageCount(cid);
    if (count > maxPerChannel) {
      await pruneMessages(cid, maxPerChannel);
    }
  }
}
