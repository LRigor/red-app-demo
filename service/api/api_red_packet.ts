import { API_RED_GRAB } from '@/shared/consts/api_paths';
import type { GrabResult, RankItem, RedPacket } from '@/shared/types/red_packet';

import { apiPost } from './';

export type { RedPacket, RankItem, GrabResult } from '@/shared/types/red_packet';

export async function grabRedPacket(rid: number, count: number, channelNs: number): Promise<GrabResult> {
  return apiPost<GrabResult>(API_RED_GRAB, {
    ns: channelNs,
    rid,
    count,
  });
}
