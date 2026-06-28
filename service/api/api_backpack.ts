import {
  API_BACKPACK_ITEMS,
  API_BACKPACK_RED_LOGS,
  API_BACKPACK_RED_SUMMARY,
} from '@/shared/consts/api_paths';
import { APP_CONFIG } from '@/shared/consts/config';
import type {
  BackpackItem,
  RedPacketLog,
  RedPacketSummary,
} from '@/shared/types/backpack';

import { apiGet } from './';

export type {
  BackpackItem,
  RedPacketLog,
  RedPacketSummary,
} from '@/shared/types/backpack';

export async function fetchRedPacketSummary(ns?: number): Promise<RedPacketSummary> {
  return apiGet<RedPacketSummary>(API_BACKPACK_RED_SUMMARY, {
    ns: ns ?? APP_CONFIG.namespace,
  });
}

export async function fetchRedPacketLogs(
  ns: number,
  page: number,
  size: number,
): Promise<{ list: RedPacketLog[]; total: number }> {
  return apiGet<{ list: RedPacketLog[]; total: number }>(API_BACKPACK_RED_LOGS, {
    ns,
    page,
    size,
  });
}

export async function fetchBackpackItems(ns?: number): Promise<BackpackItem[]> {
  const data = await apiGet<{ list: BackpackItem[] }>(API_BACKPACK_ITEMS, {
    ns: ns ?? APP_CONFIG.namespace,
  });
  return data.list ?? [];
}

export function sumBackpackItemCounts(items: BackpackItem[]): number {
  return items.reduce((sum, item) => sum + (item.count ?? 0), 0);
}

export function resolveRedPacketItemActivityNo(items: BackpackItem[]): number {
  const legacy = items.find((item) => item.activityNo === 1);
  if (legacy) return 1;
  const byName = items.find((item) => /礼包|red packet/i.test(item.name));
  return byName?.activityNo ?? 1;
}

