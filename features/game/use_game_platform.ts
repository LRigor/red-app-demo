import { useLocalSearchParams } from 'expo-router'; // ä»Ž URL ä¸­æå–è·¯ç”±å‚æ•°
import { useCallback, useEffect } from 'react';
import { Linking, Platform } from 'react-native';
import { useImmer } from 'use-immer'; // ä¸å¯å˜çŠ¶æ€æ›´æ–°

import { useUser } from '@/shared/hooks/use_user'; // å½“å‰ç™»å½•ç”¨æˆ·ä¿¡æ¯
import { fetchBackpackItems,
    fetchRedPacketSummary,
    resolveRedPacketItemActivityNo,
    sumBackpackItemCounts,
} from '@/service/api/api_backpack'; // èƒŒåŒ…ç»Ÿè®¡
import { fetchGameUserInfo, fetchPlatformDetail, unbindGamePlatform } from '@/service/api/api_game'; // æ¸¸æˆå¹³å° API
import { fetchWalletInfo } from '@/service/api/api_wallet'; // é’±åŒ…
import { refreshPlatformAndOpenGrabRed } from '@/shared/utility/xnav/grab_red_nav'; // ç»‘å®šåŽè·³è½¬æŠ¢çº¢åŒ…
import type { GamePlatformDetail, GamePlatformState, GameUserInfo } from '@/shared/types/game';

/** Web ç«¯ç‚¹å‡»ç»‘å®šæŒ‰é’®æ—¶å…ˆç§»é™¤ input ç„¦ç‚¹ï¼Œé¿å…è™šæ‹Ÿé”®ç›˜é®æŒ¡å¼¹çª— */
function blurActiveElementOnWeb() {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const el = document.activeElement as HTMLElement | null;
    el?.blur?.();
}

/** æ¸¸æˆå¹³å°è¯¦æƒ…é¡µ Headless Hook */
export function useGamePlatform(): GamePlatformState {
    const { loading: authLoading, refresh: refreshAuth, user } = useUser();
    const { id, bind } = useLocalSearchParams<{ id: string; bind?: string }>();

    // Web ç«¯æ¸…ç† URL ä¸­çš„å†—ä½™ id æŸ¥è¯¢å‚æ•°
    useEffect(() => {
        if (Platform.OS !== 'web' || typeof window === 'undefined') return;
        const cleanUrl = () => {
            const url = new URL(window.location.href);
            if (url.searchParams.has('id')) {
                url.searchParams.delete('id');
                const clean = url.searchParams.toString() ? `${url.pathname}?${url.searchParams}` : url.pathname;
                window.history.replaceState(null, '', clean);
            }
        };
        cleanUrl();
        const timer = requestAnimationFrame(() => cleanUrl());
        return () => cancelAnimationFrame(timer);
    }, [id]);

    const [detail, setDetail] = useImmer<GamePlatformDetail | null>(null);
    const [gameInfo, setGameInfo] = useImmer<GameUserInfo | null>(null);
    const [loading, setLoading] = useImmer(true);
    const [refreshing, setRefreshing] = useImmer(false);
    const [infoRefreshing, setInfoRefreshing] = useImmer(false);
    const [bindModalVisible, setBindModalVisible] = useImmer(false);
    const [activeTab, setActiveTab] = useImmer<'activities' | 'hotGames' | 'channels'>('channels');
    const [walletBalance, setWalletBalance] = useImmer<number | null>(null);
    const [itemCount, setItemCount] = useImmer<number | null>(null);
    const [redPacketCount, setRedPacketCount] = useImmer<number | null>(null);
    const [itemLogsActivityNo, setItemLogsActivityNo] = useImmer(1);

    const loadWallet = useCallback(async () => {
        if (!user?.id) {
            setWalletBalance(null);
            return;
        }
        try {
            const w = await fetchWalletInfo();
            setWalletBalance(w.idr);
        } catch {
            setWalletBalance(0);
        }
    }, [user?.id]);

    const loadBackpackStats = useCallback(async (ns: number) => {
        if (!user?.id) {
            setItemCount(null);
            setRedPacketCount(null);
            setItemLogsActivityNo(1);
            return;
        }
        try {
            const [items, summary] = await Promise.all([
                fetchBackpackItems(ns),
                fetchRedPacketSummary(ns),
            ]);
            setItemCount(sumBackpackItemCounts(items));
            setRedPacketCount(summary.totalCount ?? 0);
            setItemLogsActivityNo(resolveRedPacketItemActivityNo(items));
        } catch {
            setItemCount(null);
            setRedPacketCount(null);
            setItemLogsActivityNo(1);
        }
    }, [user?.id]);

    const loadGameInfo = useCallback(async (ns: number) => {
        try {
            const info = await fetchGameUserInfo(ns);
            setGameInfo(info);
        } catch { }
    }, []);

    const loadDetail = useCallback(async () => {
        if (!id) return;
        try {
            const data = await fetchPlatformDetail({ ns: Number(id) });
            setDetail(data);
            if (data.binding?.bound && data.platform?.ns) await loadGameInfo(data.platform.ns);
            if (bind === '1' && !data.binding?.bound) setBindModalVisible(true);
        } catch (e: any) {
            console.warn('åŠ è½½å¹³å°è¯¦æƒ…å¤±è´¥:', e.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [id, bind, loadGameInfo]);

    useEffect(() => {
        if (authLoading) return;
        loadDetail();
    }, [authLoading, loadDetail]);

    const isBound = detail?.binding?.bound ?? false;
    const platform = detail?.platform;

    const visitUrl = platform?.url ?? null;
    const h5Url = platform?.h5Url ?? '';
    const apkUrl = platform?.apkUrl ?? '';

    useEffect(() => {
        if (authLoading || !detail?.binding?.bound || !user?.id) {
            setWalletBalance(null);
            setItemCount(null);
            setRedPacketCount(null);
            setItemLogsActivityNo(1);
            return;
        }
        loadWallet();
    }, [authLoading, detail?.binding?.bound, user?.id, loadWallet]);

    useEffect(() => {
        if (authLoading || !detail?.binding?.bound || !platform?.ns || !user?.id) {
            setItemCount(null);
            setRedPacketCount(null);
            setItemLogsActivityNo(1);
            return;
        }
        loadBackpackStats(platform.ns);
    }, [authLoading, detail?.binding?.bound, platform?.ns, user?.id, loadBackpackStats]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadDetail();
    }, [loadDetail]);

    const handleBindPress = () => {
        blurActiveElementOnWeb();
        setBindModalVisible(true);
    };

    const handleInfoRefresh = useCallback(async () => {
        if (!platform?.ns) return;
        setInfoRefreshing(true);
        await loadGameInfo(platform.ns);
        await loadWallet();
        await loadBackpackStats(platform.ns);
        setInfoRefreshing(false);
    }, [platform?.ns, loadGameInfo, loadWallet, loadBackpackStats]);

    const handleUnbind = useCallback(async () => {
        if (!platform?.ns) return;
        await unbindGamePlatform(platform.ns);
        await loadDetail();
    }, [loadDetail, platform?.ns]);

    const handleBindDismiss = () => { setBindModalVisible(false); };
    const handleBindSuccess = useCallback(async () => {
        setBindModalVisible(false);
        refreshAuth().catch(() => { });
        const ns = platform?.ns ?? (id ? Number(id) : 0);
        if (!ns) {
            loadDetail();
            return;
        }
        const data = await refreshPlatformAndOpenGrabRed(ns);
        if (data) {
            setDetail(data);
            if (data.binding?.bound && data.platform?.ns) await loadGameInfo(data.platform.ns);
        } else {
            loadDetail();
        }
    }, [platform?.ns, id, loadDetail, loadGameInfo, refreshAuth, setBindModalVisible, setDetail]);

    const handleOpenPlatformUrl = () => {
        if (!visitUrl) return;
        void Linking.openURL(visitUrl);
    };

    const handleOpenH5 = () => {
        if (!h5Url) return;
        void Linking.openURL(h5Url);
    };

    const handleOpenApk = () => {
        if (!apkUrl) return;
        void Linking.openURL(apkUrl);
    };

    return {
        detail, gameInfo, loading, refreshing, infoRefreshing, bindModalVisible,
        activeTab, isBound, platform,
        walletBalance, itemCount, redPacketCount, itemLogsActivityNo,
        setActiveTab, onRefresh,
        handleBindPress, handleInfoRefresh,
        handleUnbind, handleBindDismiss, handleBindSuccess, handleOpenPlatformUrl,
        visitUrl,
        h5Url, apkUrl, handleOpenH5, handleOpenApk,
    };
}

