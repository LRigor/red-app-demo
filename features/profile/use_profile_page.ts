import * as Haptics from 'expo-haptics';
import { useCallback, useRef } from 'react';
import { useImmer } from 'use-immer';

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast';
import { APP_CONFIG } from '@/shared/consts/config';
import { DEV_TAP_COUNT, DEV_TAP_WINDOW } from '@/shared/consts/profile';
import { useLanguage } from '@/shared/hooks/use_language';
import { useUser } from '@/shared/hooks/use_user';
import { ApiError } from '@/service/api';
import type { ProfilePageState, ProfileUiState } from '@/features/profile/types';
import { hapticLight } from '@/shared/utility/xhaptic';

export function useProfilePage(): ProfilePageState {
    const toast = useAppleToast();
    const { refreshUser, logout } = useUser();
    const { t } = useLanguage();

    const [ui, setUi] = useImmer<ProfileUiState>({
        devMode: false,
        showDeviceInfo: false,
        showAppConfig: false,
        showLanguagePicker: false,
        refreshing: false,
        loggingOut: false,
    });
    const tapCount = useRef(0);
    const lastTap = useRef(0);

    /** env 为 false 时：连点版本号解锁开发者区块；env 为 true 时无需彩蛋 */
    const onVersionTap = useCallback(() => {
        if (APP_CONFIG.profileDeveloperSectionEnabled) return;
        const now = Date.now();
        if (now - lastTap.current > DEV_TAP_WINDOW) tapCount.current = 0;
        lastTap.current = now;
        tapCount.current += 1;
        if (tapCount.current >= DEV_TAP_COUNT) {
            setUi(d => { d.devMode = !d.devMode; });
            tapCount.current = 0;
            for (let i = 0; i < 5; i++) {
                setTimeout(() => {
                    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }, i * 100);
            }
        }
    }, []);

    const handleRefresh = useCallback(async () => {
        if (ui.refreshing) return;
        try {
            setUi(d => { d.refreshing = true; });
            await refreshUser();
            toast.success(t.profile.refreshSuccess);
        } catch (error) {
            const msg = error instanceof ApiError && error.message ? error.message : t.profile.refreshFailed;
            toast.error(msg);
        } finally {
            setUi(d => { d.refreshing = false; });
        }
    }, [refreshUser, ui.refreshing, t.profile.refreshFailed, t.profile.refreshSuccess, toast]);

    const handleLogout = useCallback(async () => {
        if (ui.loggingOut) return;
        hapticLight();
        setUi(d => { d.loggingOut = true; });
        try { await logout(); } finally { setUi(d => { d.loggingOut = false; }); }
    }, [ui.loggingOut, logout]);

    return { ui, setUi, onVersionTap, handleRefresh, handleLogout };
}
