import { fetchPlatformDetail } from '@/service/api/api_game'; // 游戏平台详情 API
import { openChannel } from '@/shared/consts/navigation'; // 进入频道抢红包
import type { GamePlatformDetail } from '@/shared/types/game';

import { resolveRedChannelId } from './red_channel';

/** 绑定成功后刷新平台详情，若有红包频道则跳转抢红包 */
export async function refreshPlatformAndOpenGrabRed(ns: number): Promise<GamePlatformDetail | null> {
    try {
        const data = await fetchPlatformDetail({ ns });
        const channelId = resolveRedChannelId(data.channels);
        if (channelId) openChannel(channelId);
        return data;
    } catch {
        return null;
    }
}

/** 批量解析已绑定平台的红包频道 ID（平台卡片页用） */
export async function fetchRedChannelMap(boundNsList: number[]): Promise<Record<number, number>> {
    if (!boundNsList.length) return {};
    const pairs = await Promise.all(
        boundNsList.map(async (ns) => {
            try {
                const detail = await fetchPlatformDetail({ ns });
                const channelId = resolveRedChannelId(detail.channels);
                return channelId ? ([ns, channelId] as const) : null;
            } catch {
                return null;
            }
        }),
    );
    return Object.fromEntries(pairs.filter(Boolean) as [number, number][]);
}
