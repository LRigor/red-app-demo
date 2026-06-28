import { Skeleton } from 'heroui-native';
import React from 'react';
import { Text, View } from 'react-native';

import BindPhoneModal from '@/features/game/bind_phone_modal';
import GamePlatformScrollArea from '@/features/game/game_platform_scroll';
import { useLanguage } from '@/shared/hooks/use_language';
import type { GamePlatformState } from '@/shared/types/game';

/** 加载占位：关闭 shimmer 动画，减少首屏 CPU */
function GamePlatformLoadingSkeleton() {
    return (
        <View className="flex-1 px-4 pt-4 gap-4">
            <Skeleton isLoading isAnimatedStyleActive={false} className="w-full h-[200px] rounded-xl" />
            <View className="flex-row items-center gap-3">
                <Skeleton isLoading isAnimatedStyleActive={false} className="w-16 h-16 rounded-full" />
                <View className="flex-1 gap-2">
                    <Skeleton isLoading isAnimatedStyleActive={false} className="w-32 h-5 rounded-md" />
                    <Skeleton isLoading isAnimatedStyleActive={false} className="w-48 h-4 rounded-md" />
                </View>
            </View>
            <Skeleton isLoading isAnimatedStyleActive={false} className="w-full h-28 rounded-xl" />
            <Skeleton isLoading isAnimatedStyleActive={false} className="w-full h-40 rounded-xl" />
        </View>
    );
}

export default function GamePlatformSkinDefault({
    detail,
    gameInfo,
    loading,
    refreshing,
    infoRefreshing,
    bindModalVisible,
    activeTab,
    isBound,
    platform,
    itemCount,
    redPacketCount,
    itemLogsActivityNo,
    setActiveTab,
    onRefresh,
    handleBindPress,
    handleInfoRefresh,
    handleBindDismiss,
    handleBindSuccess,
    h5Url,
    apkUrl,
    handleOpenH5,
    handleOpenApk,
}: GamePlatformState) {
    const { t } = useLanguage();
    const gt = t.gamePlatform;
    const bt = t.backpack;

    return (
        <View className="flex-1 bg-background">
            {loading ? (
                <GamePlatformLoadingSkeleton />
            ) : !platform || !detail ? (
                <View className="flex-1 items-center justify-center">
                    <Text className="text-muted">{gt.loadFailed}</Text>
                </View>
            ) : (
                <GamePlatformScrollArea
                    platform={platform}
                    detail={detail}
                    gameInfo={gameInfo}
                    isBound={isBound}
                    activeTab={activeTab}
                    refreshing={refreshing}
                    infoRefreshing={infoRefreshing}
                    itemCount={itemCount}
                    redPacketCount={redPacketCount}
                    itemLogsActivityNo={itemLogsActivityNo}
                    h5Url={h5Url}
                    apkUrl={apkUrl}
                    gt={gt}
                    bt={bt}
                    setActiveTab={setActiveTab}
                    onRefresh={onRefresh}
                    onBindPress={handleBindPress}
                    onInfoRefresh={handleInfoRefresh}
                    onOpenH5={handleOpenH5}
                    onOpenApk={handleOpenApk}
                />
            )}

            <BindPhoneModal
                visible={bindModalVisible}
                ns={platform?.ns ?? 0}
                platformName={platform?.name ?? ''}
                phonePrefix={platform?.phonePrefix ?? '+62'}
                onDismiss={handleBindDismiss}
                onSuccess={handleBindSuccess}
            />
        </View>
    );
}
