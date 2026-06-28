import { router } from 'expo-router';
import { Platform } from 'react-native';

export function blurActiveElementOnWeb() {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const el = document.activeElement as HTMLElement | null;
    el?.blur?.();
}

export function pushRoute(pathname: string, params?: Record<string, string | number>) {
    blurActiveElementOnWeb();
    if (params && Object.keys(params).length > 0) {
        router.push({ pathname, params } as any);
        return;
    }
    router.push(pathname as any);
}

export const openHome = () => {
    blurActiveElementOnWeb();
    router.replace('/(tabs)' as any);
};
export const openChannel = (channelId: string | number) => pushRoute(`/channel/${channelId}`);
export const openGame = (ns: number | string, params?: Record<string, string | number>) => pushRoute(`/game/${ns}`, params);

export const openActivity = (id: number | string, ns?: number | string) =>
    (ns != null ? pushRoute(`/game/activity/${id}`, { ns: `${ns}` }) : pushRoute(`/game/activity/${id}`));

export const openActivityOrders = (activityId: number | string, ns?: number | string) =>
    (ns != null ? pushRoute('/game/activity/orders', { activityId, ns: `${ns}` }) : pushRoute('/game/activity/orders', { activityId }));

export const openRedLogs = (ns: number) => pushRoute('/channel/red_logs', { ns });
export const openItemLogs = (payload: { ns: number | string; activityNo?: string; name?: string; icon?: string }) =>
    openRedLogs(Number(payload.ns));
export const openWallet = () => pushRoute('/wallet');

export const openBindEmail = () => pushRoute('/auth/bind_email');
export const openLogin = () => pushRoute('/auth/login');
export const openPlatformLogin = () => pushRoute('/auth/platform_login');
export const openEmailLogin = () => pushRoute('/auth/email_login');
export const openEmailRegister = () => pushRoute('/auth/email_register');

export const openProfileView = () => pushRoute('/profile/view');
export const openProfileEdit = () => pushRoute('/profile/edit');
export const openProfileUsername = () => pushRoute('/profile/username');
export const openProfileEmail = () => pushRoute('/profile/email');
export const openProfilePassword = () => pushRoute('/profile/password');
