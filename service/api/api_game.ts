import {
  API_GAME_ACTIVITY_DETAIL,
  API_GAME_ACTIVITY_ORDERS,
  API_GAME_BIND_PHONE,
  API_GAME_BINDINGS,
  API_GAME_CLAIM_REWARD,
  API_GAME_PLATFORM_DETAIL,
  API_GAME_PLATFORMS,
  API_GAME_UNBIND,
  API_GAME_USER_INFO,
} from '@/shared/consts/api_paths';
import { APP_CONFIG } from '@/shared/consts/config';
import type {
  ClaimRewardResult,
  GameActivityDetail,
  GameActivityOrder,
  GameBinding,
  GamePlatform,
  GamePlatformDetail,
  GameUserInfo,
} from '@/shared/types/game';

import { apiGet, apiPost } from './';

export type {
  ClaimRewardResult,
  GameActivity,
  GameActivityDetail,
  GameActivityOrder,
  GameBinding,
  GamePlatform,
  GamePlatformDetail,
  GameUserInfo,
} from '@/shared/types/game';

export async function fetchGamePlatforms(): Promise<GamePlatform[]> {
  const data = await apiGet<{ list: GamePlatform[] }>(API_GAME_PLATFORMS, {});
  return data.list ?? [];
}

export interface GameBindingsResult {
  list: GameBinding[];
  bindRewardHint?: string;
}

export async function fetchGameBindings(): Promise<GameBindingsResult> {
  const data = await apiGet<GameBindingsResult>(API_GAME_BINDINGS, {});
  return { list: data.list ?? [], bindRewardHint: data.bindRewardHint };
}

export async function fetchPlatformDetail(
  opts: { ns?: number; slug?: string },
): Promise<GamePlatformDetail> {
  const params: Record<string, string | number> = {};
  if (opts.ns) params.ns = opts.ns;
  if (opts.slug) params.slug = opts.slug;
  return apiGet<GamePlatformDetail>(API_GAME_PLATFORM_DETAIL, params);
}

export async function bindGamePhone(ns: number, phone: string): Promise<GameBinding> {
  return apiPost<GameBinding>(API_GAME_BIND_PHONE, { ns, phone });
}

export async function fetchGameUserInfo(ns: number): Promise<GameUserInfo> {
  return apiGet<GameUserInfo>(API_GAME_USER_INFO, { ns });
}

export async function unbindGamePlatform(ns: number): Promise<void> {
  await apiPost(API_GAME_UNBIND, { ns });
}

export async function fetchActivityDetail(
  activityId: number,
  ns: number = APP_CONFIG.namespace,
): Promise<GameActivityDetail> {
  return apiGet<GameActivityDetail>(API_GAME_ACTIVITY_DETAIL, { ns, id: activityId });
}

export async function claimActivityReward(
  no: number,
  ns: number = APP_CONFIG.namespace,
  platformNs?: number,
): Promise<ClaimRewardResult> {
  const body: Record<string, number> = { ns, no };
  if (platformNs) body.platformNs = platformNs;
  return apiPost<ClaimRewardResult>(API_GAME_CLAIM_REWARD, body);
}

export async function fetchActivityOrders(
  activityId: number,
  page = 1,
  size = 20,
  ns: number = APP_CONFIG.namespace,
): Promise<{ list: GameActivityOrder[]; total: number }> {
  return apiGet<{ list: GameActivityOrder[]; total: number }>(
    API_GAME_ACTIVITY_ORDERS,
    { ns, activityId, page, size },
  );
}

