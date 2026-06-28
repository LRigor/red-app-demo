import {
  API_CHANNEL_LIST,
  API_CHANNEL_MESSAGES,
  API_CHANNEL_REACTION,
  API_CHANNEL_SUBSCRIPTIONS,
} from '@/shared/consts/api_paths';
import { DEFAULT_CHANNEL_TYPES } from '@/shared/consts/channel'; // 默认订阅频道类型
import { APP_CONFIG } from '@/shared/consts/config';
import type { Channel, ChannelListResponse, ChannelMessagesResponse, ChannelMsgItem, ToggleReactionResponse } from '@/shared/types/channel';

import { getDeviceId } from '../device_id';
import { apiGet, apiPost } from './';

export type { Channel, ChannelMsgItem } from '@/shared/types/channel';

/**
 * 获取频道列表。
 * 该接口不需要登录态，使用 deviceId 作为身份标识。
 */
export async function fetchChannelList(
  types?: number[] | null,
): Promise<ChannelListResponse> {
  const deviceId = await getDeviceId();

  const params: Record<string, any> = {
    ns: APP_CONFIG.namespace,
    deviceId,
  };

  // `types`:
  // - undefined => use app default filter
  // - null => fetch all types (omit param)
  // - number[] => explicit filter
  if (types === undefined) params.types = [...DEFAULT_CHANNEL_TYPES];
  else if (types !== null) params.types = types;

  return apiGet<ChannelListResponse>(API_CHANNEL_LIST, params);
}

/**
 * 登录用户可订阅的频道列表：与 `/channel/list` 相同的 types 语义下的公开频道，再加上当前用户在 `channel_member` 中为正常成员的频道（并集去重）。
 * 必须带有效 JWT（匿名请用 `fetchChannelList`）。
 */
export async function fetchChannelSubscriptions(
  types?: number[] | null,
): Promise<ChannelListResponse> {
  const params: Record<string, any> = {
    ns: APP_CONFIG.namespace,
  };
  if (types === undefined) params.types = [...DEFAULT_CHANNEL_TYPES];
  else if (types !== null) params.types = types;

  return apiGet<ChannelListResponse>(API_CHANNEL_SUBSCRIPTIONS, params);
}

/**
 * 获取频道历史消息（从服务端 message 表查询，替代 Centrifugo history）。
 * - beforePts：加载比该 pts 更早的消息（上拉翻页）
 * - afterPts：加载比该 pts 更新的消息（增量同步，TG getDifference 风格）
 */
export async function fetchChannelMessages(
  channelId: number,
  limit: number = 10,
  beforePts?: number,
  afterPts?: number,
): Promise<ChannelMsgItem[]> {
  const params: Record<string, any> = {
    ns: APP_CONFIG.namespace,
    channelId,
    limit,
  };
  if (beforePts && beforePts > 0) params.beforePts = beforePts;
  if (afterPts && afterPts > 0) params.afterPts = afterPts;
  const res = await apiGet<ChannelMessagesResponse>(API_CHANNEL_MESSAGES, params);
  return res.list ?? [];
}

/**
 * 切换消息的表情反应（点赞/取消）。
 * 返回更新后的 reactions 列表。
 */
export async function toggleReaction(
  channelId: number,
  pts: number,
  emoji: string,
  active: boolean,
): Promise<{ emoji: string; count: number }[]> {
  const res = await apiPost<ToggleReactionResponse>(API_CHANNEL_REACTION, {
    ns: APP_CONFIG.namespace,
    channelId,
    pts,
    emoji,
    active,
  });
  return res.reactions ?? [];
}

/**
 * 表情切换（含旧表情自动取消）：UI 层统一调此函数，无需各组件重复写 prevActive 判断。
 * 适用于礼包卡片、帖子等任何带表情反应的消息类型。
 */
export async function switchReaction(
  channelId: number,
  pts: number,
  emoji: string,
  willActivate: boolean,
  prevActive?: string,
): Promise<{ emoji: string; count: number }[]> {
  if (prevActive && prevActive !== emoji) {
    await toggleReaction(channelId, pts, prevActive, false);
  }
  return await toggleReaction(channelId, pts, emoji, willActivate);
}
