import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // Material Design 图标
import { PressableFeedback, Skeleton, Spinner } from 'heroui-native'; // HeroUI 组件
import { FlashList } from '@shopify/flash-list'; // 高性能列表，回收复用替代 FlatList 虚拟化
import React from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // 安全区距离

import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { useTheme } from '@/shared/hooks/use_theme'; // 主题色
import type { ActivityOrdersState } from '@/shared/types/game';

export default function ActivityOrdersSkinDefault({ orders, total, loading, loadingMore, handleLoadMore, handleBackPress, handleRefresh, renderItem }: ActivityOrdersState) {
    const insets = useSafeAreaInsets();
    const { t } = useLanguage();
    const { colors } = useTheme();
    const gt = t.gamePlatform;

    return (
        <View className="flex-1 bg-background">
            {/* 头部 */}
            <View className="flex-row items-center px-4 pb-3" style={{ paddingTop: insets.top + 8 }}>
                <PressableFeedback onPress={handleBackPress} className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-card">
                    <MaterialCommunityIcons name="arrow-left" size={22} color={colors.text} />
                </PressableFeedback>
                <Text className="text-base leading-6 flex-1 font-bold text-primary">{gt.myRewards}</Text>
                {total > 0 && (
                    <Text className="text-[11px] leading-4 mr-2 text-muted">({total})</Text>
                )}
                <PressableFeedback onPress={handleRefresh} className="w-9 h-9 rounded-full items-center justify-center bg-card">
                    <MaterialCommunityIcons name="refresh" size={20} color={colors.primary} />
                </PressableFeedback>
            </View>

            {loading ? (
                <View className="px-4 pt-2">
                    {[0, 1, 2, 3, 4].map((i) => (
                        <View key={i} className="rounded-xl bg-card px-3 py-2.5 mb-1.5">
                            <View className="flex-row items-center">
                                <Skeleton isLoading className="w-8 h-8 rounded-lg" />
                                <View className="flex-1 ml-2.5">
                                    <Skeleton isLoading className="w-28 h-4 rounded-md" />
                                    <Skeleton isLoading className="w-40 h-3 rounded-md mt-1" />
                                </View>
                                <View className="items-end">
                                    <Skeleton isLoading className="w-14 h-5 rounded-md" />
                                    <Skeleton isLoading className="w-20 h-3 rounded-md mt-1" />
                                </View>
                            </View>
                        </View>
                    ))}
                </View>
            ) : orders.length === 0 ? (
                <View className="flex-1 items-center justify-center">
                    <MaterialCommunityIcons name="gift-off-outline" size={48} color={colors.textSecondary} />
                    <Text className="text-sm leading-5 mt-3 text-muted">{gt.noOrders}</Text>
                </View>
            ) : (
                <FlashList
                    data={orders}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderItem}
                    contentContainerStyle={{ paddingTop: 8, paddingBottom: insets.bottom + 16 }}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.3}
                    ListFooterComponent={loadingMore ? <Spinner size="sm" color={colors.primary} className="my-3" /> : null}
                />
            )}
        </View>
    );
}
