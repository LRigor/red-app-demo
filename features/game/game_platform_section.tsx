import React, { useEffect, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import GameAccountCard from '@/features/game/game_account_card'; // 游戏账号卡片
import GameBanner from '@/features/game/game_banner'; // 顶部横幅
import { openItemLogs, openRedLogs } from '@/shared/consts/navigation';
import { useUser } from '@/shared/hooks/use_user'; // 登录态（用于拉背包解析 activityNo）
import { useLanguage } from '@/shared/hooks/use_language';
import {
    fetchBackpackItems,
    resolveRedPacketItemActivityNo,
} from '@/service/api/api_backpack'; // 与平台道具列表一致的 activityNo

import type { Translations } from '@/shared/consts/i18n';
import type { GamePlatformDetail, GameUserInfo } from '@/shared/types/game';

interface Props {
    /** 游戏平台详情数据 */
    detail: GamePlatformDetail | null;
    /** 游戏用户信息 */
    gameInfo: GameUserInfo | null;
    /** 是否已绑定 */
    isBound: boolean;
    /** 账号信息刷新中 */
    infoRefreshing: boolean;
    /** 游戏平台文案 */
    gt: Translations['gamePlatform'];
    /** 是否显示 Banner 返回按钮（论坛页 false，独立游戏页 true） */
    showBack?: boolean;
    /** 边框色（论坛页传节点主题色，独立页可不传） */
    borderColor?: string;
    onBindPress: () => void;
    onInfoRefresh: () => Promise<void>;
    onOpenUrl: () => void;
    /** 解析后的访问外链（含 channel.config.game_url）；无则隐藏「访问平台」 */
    visitUrl: string | null;
    /** H5 入口（third_platform.url 原值），空字符串则隐藏「进入游戏」按钮 */
    h5Url?: string;
    /** APK 下载（third_platform.apk 原值），空字符串则隐藏「安装 APK」按钮 */
    apkUrl?: string;
    /** 打开 H5 入口 */
    onOpenH5?: () => void;
    /** 打开 APK 下载 */
    onOpenApk?: () => void;
}

/** 游戏平台信息区：Banner + logo/名称 + 描述 + 账号卡片（论坛游戏节点 & 独立游戏平台页共用） */
export default function GamePlatformSection({
    detail, gameInfo, isBound, infoRefreshing, gt,
    showBack = true, borderColor,
    onBindPress, onInfoRefresh, onOpenUrl, visitUrl,
    h5Url = '', apkUrl = '', onOpenH5, onOpenApk,
}: Props) {
    const { t } = useLanguage();
    const bt = t.backpack;
    const { user } = useUser();
    const [itemLogsActivityNo, setItemLogsActivityNo] = useState(1);
    const platform = detail?.platform;

    useEffect(() => {
        let cancelled = false;
        if (!isBound || !platform?.id || !user?.id) {
            setItemLogsActivityNo(1);
            return undefined;
        }
        fetchBackpackItems(platform.id)
            .then((items) => {
                if (!cancelled) setItemLogsActivityNo(resolveRedPacketItemActivityNo(items));
            })
            .catch(() => {
                if (!cancelled) setItemLogsActivityNo(1);
            });
        return () => { cancelled = true; };
    }, [isBound, platform?.id, user?.id]);

    if (!platform) return null;

    return (
        <>
            {/* Banner */}
            <View className="mx-2 mt-2 rounded-lg overflow-hidden">
                <GameBanner banner={platform.banner} name={platform.name} showBack={showBack} />
            </View>

            {/* Logo（上浮叠在 Banner 底部）+ 名称 + 绑定/访问 */}
            <View className="mx-2 px-3 pb-2" style={{ marginTop: -30 }}>
                <Image
                    source={{ uri: encodeURI(platform.icon) }}
                    className="w-16 h-16 rounded-full"
                    style={{ borderWidth: 3, borderColor: '#1a1a2e' }}
                />
                <View className="flex-row items-center justify-between mt-2">
                    <Text className="text-lg font-bold text-node-title flex-1 mr-3" numberOfLines={1}>
                        {platform.name}
                    </Text>
                    <View className="flex-row items-center gap-2">
                        {isBound && (
                            <View className="flex-row items-center rounded-full px-2.5 py-1 bg-green-500/15">
                                <Text className="text-[11px] font-medium text-green-400">✓ {gt.bound}</Text>
                            </View>
                        )}
                        {h5Url && onOpenH5 ? (
                            <Pressable onPress={onOpenH5} className="rounded-full px-2.5 py-1 bg-node-accent-soft">
                                <Text className="text-[11px] font-medium text-node-accent">{gt.enterH5} →</Text>
                            </Pressable>
                        ) : null}
                        {apkUrl && onOpenApk ? (
                            <Pressable onPress={onOpenApk} className="rounded-full px-2.5 py-1 bg-emerald-500/15">
                                <Text className="text-[11px] font-medium text-emerald-400">⬇ {gt.installApk}</Text>
                            </Pressable>
                        ) : null}
                    </View>
                </View>
            </View>

            {/* 描述 */}
            {platform.description ? (
                <View className="mx-2 mt-1 px-3 py-2.5">
                    <Text className="text-[13px] leading-5 text-node-text-secondary">{platform.description}</Text>
                </View>
            ) : null}

            {/* 账号卡片（组件内部 px-4=16px，外层 mx-1=4px，总计 20px 与描述区 mx-2+px-3 对齐） */}
            <View className="mt-1 mx-2">
                <GameAccountCard
                    isBound={isBound}
                    gameInfo={gameInfo}
                    gt={gt}
                    itemCount={null}
                    redPacketCount={null}
                    refreshing={infoRefreshing}
                    onBindPress={onBindPress}
                    onRefresh={onInfoRefresh}
                    onItemsPress={() => openItemLogs({
                        ns: platform.ns,
                        activityNo: String(itemLogsActivityNo),
                        name: bt.redPacketItemName,
                        icon: platform.icon || 'https://placehold.co/64/png',
                    })}
                    onRedLogsPress={() => openRedLogs(platform.ns)}
                />
            </View>
        </>
    );
}
