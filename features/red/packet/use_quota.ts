/**
 * 礼包道具可用次数 Hook：SWR 管理，支持展示次数和手动刷新。
 * 抢包成功后 biz hook 会自动 mutate 该 key 刷新余量。
 */
import { useCallback } from 'react';
import useSWR from 'swr';

import { API_BACKPACK_QUOTA } from '@/shared/consts/api_paths';
import { SWR_RED_PACKET_QUOTA } from '@/shared/consts/swr_keys';
import { apiGet } from '@/service/api';

/**
 * @param channelNs 当前频道关联的游戏平台 ns（查询该 ns 下的道具余量）
 */
export function useRedPacketQuota(channelNs: number | undefined) {
    const { data, isLoading, mutate } = useSWR(
        channelNs ? [SWR_RED_PACKET_QUOTA, channelNs] as const : null,
        ([, ns]) => apiGet<{ count: number }>(API_BACKPACK_QUOTA, {
            ns,
            activityNo: 1,
        }).then((res) => res.count),
        { revalidateOnFocus: false, dedupingInterval: 5000 },
    );

    const refresh = useCallback(() => { void mutate(); }, [mutate]);

    return {
        /** 当前可用道具次数（加载中为 undefined） */
        quota: data,
        /** 是否正在加载 */
        loading: isLoading,
        /** 刷新次数（抢包后调用，稳定引用） */
        refresh,
    };
}
