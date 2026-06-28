import * as Clipboard from 'expo-clipboard'; // 剪贴板复制
import { router } from 'expo-router'; // expo-router 路由管理
import { useFocusEffect } from '@react-navigation/native'; // 页面获得焦点时触发回调
import { useCallback } from 'react';
import { useImmer } from 'use-immer'; // 不可变状态管理

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast'; // 轻提示
import { useUser } from '@/shared/hooks/use_user'; // 用户登录态
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { fetchGameBindings, fetchGamePlatforms, fetchGameUserInfo } from '@/service/api/api_game'; // 游戏平台 API
import type { ProfileViewState } from '@/features/profile/types';
import type { GameBinding, GameUserInfo, PlatformWithInfo } from '@/shared/types/game';

/** 个人资料查看页 — 数据 + 副作用 */
export function useProfileView(): ProfileViewState {
    const { user, loading: authLoading } = useUser();
    const { t } = useLanguage();
    const toast = useAppleToast();
    const pt = t.profile;
    const isLoading = authLoading || !user;

    const [platforms, setPlatforms] = useImmer<PlatformWithInfo[]>([]);
    const [activePlatformIdx, setActivePlatformIdx] = useImmer(0);
    const [loadingPlatforms, setLoadingPlatforms] = useImmer(true);

    const handleGoBack = () => { router.back(); };

    const copyValue = useCallback((value: string) => {
        Clipboard.setStringAsync(value);
        toast.success(pt.copiedToast);
    }, [pt.copiedToast, toast]);

    // 加载游戏平台列表 + 绑定信息 + 各平台游戏详情
    const loadPlatforms = useCallback(async () => {
        try {
            const list = await fetchGamePlatforms();
            let bindingMap: Record<number, GameBinding> = {};
            try {
                const bindRes = await fetchGameBindings();
                const binds = bindRes.list;
                for (const b of binds) bindingMap[b.ns] = b;
            } catch { /* 未绑定 */ }

            const results = await Promise.all(
                list.map(async (p) => {
                    const b = bindingMap[p.ns] ?? null;
                    let info: GameUserInfo | null = null;
                    if (b?.bound) {
                        try { info = await fetchGameUserInfo(p.ns); } catch { /* 获取失败跳过 */ }
                    }
                    return { platform: p, binding: b, gameInfo: info } as PlatformWithInfo;
                }),
            );
            setPlatforms(results);
        } catch { /* 加载失败静默 */ } finally {
            setLoadingPlatforms(false);
        }
    }, []);

    useFocusEffect(useCallback(() => { loadPlatforms(); }, [loadPlatforms]));

    const boundPlatforms = platforms.filter(p => p.binding?.bound);
    const activePlatform = boundPlatforms[activePlatformIdx] ?? null;

    return {
        user: user ?? null, isLoading,
        platforms, activePlatformIdx, setActivePlatformIdx,
        loadingPlatforms, boundPlatforms, activePlatform,
        copyValue, handleGoBack,
    };
}
