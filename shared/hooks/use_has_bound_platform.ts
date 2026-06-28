import useSWR from 'swr'; // 数据请求与缓存

import { fetchGameBindings } from '@/service/api/api_game'; // 获取用户各平台绑定状态
import { SWR_GAME_BINDINGS } from '@/shared/consts/swr_keys'; // 绑定状态 SWR key
import { useUser } from '@/shared/hooks/use_user'; // 当前登录态（token）

/** 绑定状态结果：hasBound=是否已绑定任意游戏平台；loading=首次加载中 */
export interface HasBoundPlatformResult {
    hasBound: boolean;
    loading: boolean;
}

/**
 * 是否已绑定「任意」游戏平台。
 * 用于 802 每日返水等需要先绑定平台才能赚取收益的活动入口提示。
 * 未登录时不发请求，hasBound 视为 false（由调用方决定是否展示提示）。
 */
export function useHasBoundPlatform(): HasBoundPlatformResult {
    const { token } = useUser();
    const { data, isLoading } = useSWR(
        token ? SWR_GAME_BINDINGS : null,
        fetchGameBindings,
        { revalidateOnFocus: true },
    );

    const hasBound = (data?.list ?? []).some((b) => b.bound);
    return { hasBound, loading: isLoading };
}
