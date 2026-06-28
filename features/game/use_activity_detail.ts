import { useCallback, useEffect, useMemo } from 'react';
import { Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router'; // 路由参数与导航
import { useImmer } from 'use-immer'; // 不可变状态更新

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast'; // 自定义 Toast
import { openActivityOrders } from '@/shared/consts/navigation'; // 路由跳转
import { useUser } from '@/shared/hooks/use_user'; // 当前登录用户信息
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { AnalyticsEvents, logEvent } from '@/service/analytics'; // Firebase 埋点
import { claimActivityReward, fetchActivityDetail } from '@/service/api/api_game'; // 活动 API
import { hapticLight } from '@/shared/utility/xhaptic'; // 按钮轻触震动
import type { ActivityConfig, ActivityDetailState, GameActivityDetail } from '@/shared/types/game';

/** 格式化数量：>=1w 显示 w，>=1k 显示 k */
export function formatCount(n: number): string {
    if (n >= 10000) return `${(n / 10000).toFixed(1)}w`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
    return String(n);
}

/** 解析活动 config JSON 字符串 */
export function parseConfig(config: string | null): ActivityConfig | null {
    if (!config) return null;
    try { return JSON.parse(config) as ActivityConfig; } catch { return null; }
}

/** 格式化金额：>=1w 显示 w，>=1k 显示 k */
export function formatMoney(amount: number): string {
    if (amount >= 10000) {
        const w = amount / 10000;
        return w % 1 === 0 ? `${w}w` : `${w.toFixed(1)}w`;
    }
    if (amount >= 1000) {
        const k = amount / 1000;
        return k % 1 === 0 ? `${k}k` : `${k.toFixed(1)}k`;
    }
    return String(amount);
}

/** 活动详情页 Headless Hook */
export function useActivityDetail(): ActivityDetailState {
    const { loading: authLoading } = useUser();
    const toast = useAppleToast();
    const router = useRouter();
    const { t } = useLanguage();
    const { id, ns } = useLocalSearchParams<{ id: string; ns?: string }>();
    // 活动必须按「具体平台 ns」精确匹配查询；从平台详情页等入口跳转时会带上 ns query 参数
    const nsNum = ns ? Number(ns) : undefined;

    const [detail, setDetail] = useImmer<GameActivityDetail | null>(null);
    const [loading, setLoading] = useImmer(true);
    const [refreshing, setRefreshing] = useImmer(false);
    const [claiming, setClaiming] = useImmer(false);

    const gt = t.gamePlatform;

    const loadDetail = useCallback(async () => {
        if (!id) return;
        try {
            const data = await fetchActivityDetail(Number(id), nsNum);
            setDetail(data);
        } catch (e: any) {
            console.warn('加载活动详情失败:', e.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [id, nsNum]);

    useEffect(() => {
        if (authLoading) return;
        loadDetail();
    }, [authLoading, loadDetail]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadDetail();
    }, [loadDetail]);

    const config = useMemo(() => parseConfig(detail?.config ?? null), [detail?.config]);

    const handleClaimReward = useCallback(async () => {
        if (!detail || claiming) return;
        hapticLight();
        setClaiming(true);
        try {
            const result = await claimActivityReward(detail.no, nsNum);
            logEvent(AnalyticsEvents.CLAIM_REWARD, {
                activity_id: detail.no,
                activity_name: detail.name,
                red_packet_count: result.redPacketCount,
            });
            if (result.redPacketCount > 0) {
                toast.success(gt.claimSuccess.replace('{count}', String(result.redPacketCount)).replace('{total}', String(result.totalRedPacketCount)));
            } else {
                toast.warning(gt.claimEmpty);
            }
        } catch (e: any) {
            toast.error(e?.message || gt.claimFailed);
        } finally {
            setClaiming(false);
        }
    }, [detail, claiming, gt, nsNum]);

    const handleViewOrders = useCallback(() => {
        if (!id) return;
        openActivityOrders(id, nsNum);
    }, [id, nsNum]);

    const handleBackPress = useCallback(() => {
        hapticLight();
        router.back();
    }, [router]);

    const handleRecharge = useCallback(() => {
        if (!config?.recharge_url) return;
        hapticLight();
        logEvent(AnalyticsEvents.RECHARGE_CLICK, {
            activity_id: id ?? '',
            url: config.recharge_url,
        });
        Linking.openURL(config.recharge_url);
    }, [config?.recharge_url, id]);

    return { detail, loading, refreshing, claiming, config, onRefresh, handleClaimReward, handleViewOrders, handleBackPress, handleRecharge };
}
