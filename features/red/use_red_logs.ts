import { useLocalSearchParams, useRouter } from 'expo-router'; // 路由参数 & 导航
import { useCallback, useEffect } from 'react';
import { useImmer } from 'use-immer'; // 不可变状态管理

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast'; // Apple 风格 Toast
import { RED_LOG_PAGE_SIZE } from '@/shared/consts/app'; // 礼包记录每页条数
import { useUser } from '@/shared/hooks/use_user'; // 用户认证状态
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { fetchRedPacketLogs, fetchRedPacketSummary } from '@/service/api/api_backpack'; // 礼包记录 & 统计接口
import { hapticLight } from '@/shared/utility/xhaptic'; // 按钮轻触震动

import type { RedLogsState, RedLogsViewMode, RedPacketLog, RedPacketSummary } from '@/shared/types/backpack';

/** 礼包记录页业务逻辑 Hook */
export function useRedLogs(): RedLogsState {
    const { loading: authLoading, token, user, isLoggedOut } = useUser();
    const router = useRouter();
    const toast = useAppleToast();
    const { t } = useLanguage();
    const bt = t.backpack;

    const { ns } = useLocalSearchParams<{ ns: string }>();
    const nsNum = Number(ns) || 0;

    const [summary, setSummary] = useImmer<RedPacketSummary | null>(null);
    const [logs, setLogs] = useImmer<RedPacketLog[]>([]);
    const [total, setTotal] = useImmer(0);
    const [page, setPage] = useImmer(1);
    const [loading, setLoading] = useImmer(true);
    const [loadingMore, setLoadingMore] = useImmer(false);
    const [viewMode, setViewMode] = useImmer<RedLogsViewMode>('chart');

    const resetState = useCallback(() => {
        setSummary(null);
        setLogs([]);
        setTotal(0);
        setPage(1);
    }, [setSummary, setLogs, setTotal, setPage]);

    const loadData = useCallback(async (p: number, append = false) => {
        if (!nsNum) {
            resetState();
            setLoading(false);
            setLoadingMore(false);
            return;
        }
        try {
            const [summaryData, logsData] = await Promise.all([
                p === 1 ? fetchRedPacketSummary(nsNum) : Promise.resolve(null),
                fetchRedPacketLogs(nsNum, p, RED_LOG_PAGE_SIZE),
            ]);
            if (summaryData) setSummary(summaryData);
            setLogs((prev) => (append ? [...prev, ...(logsData.list ?? [])] : logsData.list ?? []));
            setTotal(logsData.total);
            setPage(p);
        } catch (e: any) {
            console.warn('Load red logs failed:', e.message);
            resetState();
            toast.error(bt.loadFailed);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [nsNum, bt.loadFailed, resetState, setLoading, setLoadingMore, setLogs, setPage, setSummary, setTotal, toast]);

    useEffect(() => {
        if (authLoading) return;
        // 会话变更/退出后：立刻清理，避免残留上个账号数据
        if (!token || !user || isLoggedOut) {
            resetState();
            setLoading(false);
            setLoadingMore(false);
            return;
        }
        loadData(1);
    }, [authLoading, token, user?.id, isLoggedOut, loadData, resetState, setLoading, setLoadingMore]);

    const handleLoadMore = useCallback(() => {
        if (loadingMore || logs.length >= total) return;
        setLoadingMore(true);
        loadData(page + 1, true);
    }, [loadingMore, logs.length, total, page, loadData]);

    const handleBackPress = () => { hapticLight(); router.back(); };

    const handleRefresh = useCallback(() => {
        setLoading(true);
        loadData(1).then(() => toast.success(bt.refreshOk));
    }, [loadData, bt.refreshOk, toast]);

    return { summary, logs, total, loading, loadingMore, viewMode, setViewMode, handleLoadMore, handleBackPress, handleRefresh };
}
