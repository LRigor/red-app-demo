import React, { useCallback, useEffect } from 'react';
import { Text, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // Material Design 图标
import { Avatar } from 'heroui-native'; // HeroUI 头像组件
import { useLocalSearchParams, useRouter } from 'expo-router'; // 路由参数与导航
import { useImmer } from 'use-immer'; // 不可变状态更新

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast'; // 自定义 Toast
import { APP_CONFIG } from '@/shared/consts/config'; // 活动订单分页条数
import { ORDER_STATUS_MAP } from '@/features/game/styles'; // 订单状态映射
import { useUser } from '@/shared/hooks/use_user'; // 当前登录用户信息
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { useTheme } from '@/shared/hooks/use_theme'; // 主题色
import { fetchActivityOrders } from '@/service/api/api_game'; // 活动订单 API
import { hapticLight } from '@/shared/utility/xhaptic'; // 按钮轻触震动
import type { ActivityOrdersState, GameActivityOrder } from '@/shared/types/game';

/** 活动订单页 Headless Hook */
export function useActivityOrders(): ActivityOrdersState {
    const { loading: authLoading } = useUser();
    const router = useRouter();
    const { t } = useLanguage();
    const { colors } = useTheme();
    const toast = useAppleToast();
    const { activityId, ns } = useLocalSearchParams<{ activityId: string; ns?: string }>();
    // 订单按「活动所属平台 ns」过滤，必须从详情页透传过来，否则会回退到 APP_CONFIG.namespace
    const nsNum = ns ? Number(ns) : undefined;

    const [orders, setOrders] = useImmer<GameActivityOrder[]>([]);
    const [total, setTotal] = useImmer(0);
    const [page, setPage] = useImmer(1);
    const [loading, setLoading] = useImmer(true);
    const [loadingMore, setLoadingMore] = useImmer(false);

    const gt = t.gamePlatform;

    const loadOrders = useCallback(async (p: number, append = false) => {
        if (!activityId) return;
        try {
            const data = await fetchActivityOrders(Number(activityId), p, APP_CONFIG.activityOrderPageSize, nsNum);
            setOrders((prev) => (append ? [...prev, ...(data.list ?? [])] : data.list ?? []));
            setTotal(data.total);
            setPage(p);
        } catch (e: any) {
            console.warn('加载订单失败:', e.message);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [activityId, nsNum]);

    useEffect(() => {
        if (authLoading) return;
        loadOrders(1);
    }, [authLoading, loadOrders]);

    const handleLoadMore = useCallback(() => {
        if (loadingMore || orders.length >= total) return;
        setLoadingMore(true);
        loadOrders(page + 1, true);
    }, [loadingMore, orders.length, total, page, loadOrders]);

    const handleBackPress = () => {
        hapticLight();
        if (activityId) {
            // 透传 ns，避免回到详情页后又因 ns 缺失走兜底再次 404
            const qs = nsNum ? `?ns=${nsNum}` : '';
            router.dismissTo(`/game/activity/${activityId}${qs}` as any);
        } else {
            router.back();
        }
    };

    const handleRefresh = () => {
        hapticLight();
        setLoading(true);
        loadOrders(1).then(() => toast.success(gt.refreshSuccess));
    };

    const renderItem = useCallback(({ item }: { item: GameActivityOrder }) => {
        const statusInfo = ORDER_STATUS_MAP[item.status] ?? ORDER_STATUS_MAP[0];
        const statusLabel = (gt as any)[statusInfo.key] ?? '';

        return (
            <View className="mx-4 mb-1.5 rounded-xl bg-card px-3 py-2.5">
                <View className="flex-row items-center">
                    {item.icon ? (
                        <Avatar alt={item.title} style={{ width: 32, height: 32, marginRight: 10, backgroundColor: 'transparent' }}>
                            <Avatar.Image source={{ uri: item.icon }} />
                        </Avatar>
                    ) : (
                        <View className="mr-2.5 h-8 w-8 items-center justify-center rounded-lg bg-primary/8">
                            <MaterialCommunityIcons name="gift" size={16} color={colors.primary} />
                        </View>
                    )}
                    <View className="flex-1 mr-2">
                        <Text className="text-[13px] leading-[18px] font-semibold text-foreground" numberOfLines={1}>{item.title}</Text>
                        <Text className="text-[11px] leading-4 text-muted" numberOfLines={1}>{item.desc}</Text>
                    </View>
                    <View className="items-end">
                        <View className="flex-row items-center rounded-md bg-[#F59E0B]/8 px-1.5 py-[2px]">
                            <Text className="text-sm font-bold" style={{ color: '#F59E0B' }}>+{item.amount}</Text>
                            <Text className="text-[10px] ml-0.5" style={{ color: '#F59E0B' }}>{gt.timesUnit}</Text>
                        </View>
                        <View className="flex-row items-center mt-0.5 gap-1.5">
                            <Text className="text-[10px] text-muted">{item.createdAt?.slice(5, 16).replace('T', ' ')}</Text>
                            <Text className="text-[10px]" style={{ color: statusInfo.color }}>{statusLabel}</Text>
                        </View>
                    </View>
                </View>
            </View>
        );
    }, [colors, gt]);

    return { orders, total, loading, loadingMore, handleLoadMore, handleBackPress, handleRefresh, renderItem };
}
