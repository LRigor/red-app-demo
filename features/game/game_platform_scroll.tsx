import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { BlurView } from 'expo-blur';
import { Avatar, PressableFeedback, Tabs } from 'heroui-native';
import React, { memo, useCallback, useRef, useState } from 'react';
import {
    NativeScrollEvent,
    NativeSyntheticEvent,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import GameAccountCard from '@/features/game/game_account_card';
import GameActivityList from '@/features/game/game_activity_list';
import GameBanner from '@/features/game/game_banner';
import HotGameList from '@/features/game/hot_game_list';
import { openChannel, openItemLogs, openRedLogs } from '@/shared/consts/navigation';
import { IS_ANDROID, IS_IOS, IS_WEB } from '@/shared/consts/platform';
import type { Translations } from '@/shared/consts/i18n';
import { useTheme } from '@/shared/hooks/use_theme';
import { BLUR_CONFIG } from '@/shared/styles/app';
import type { GamePlatform, GamePlatformDetail, GameUserInfo } from '@/shared/types/game';

/** 吸顶栏：仅随 isSticky 重渲染，不牵动下方 Tab / 账号卡片 */
interface StickyHeaderProps {
    isSticky: boolean;
    platform: GamePlatform;
    isBound: boolean;
    h5Url: string;
    apkUrl: string;
    gt: Translations['gamePlatform'];
    onOpenH5: () => void;
    onOpenApk: () => void;
}

const PlatformStickyHeader = memo(function PlatformStickyHeader({
    isSticky,
    platform,
    isBound,
    h5Url,
    apkUrl,
    gt,
    onOpenH5,
    onOpenApk,
}: StickyHeaderProps) {
    const insets = useSafeAreaInsets();
    const { colors, isDark } = useTheme();

    const actionChips = isSticky ? (
        <View className="flex-row items-center gap-2">
            {isBound && (
                <View className="flex-row items-center rounded-full px-2 py-0.5 bg-primary/10">
                    <MaterialCommunityIcons name="check-circle" size={12} color={colors.primary} />
                    <Text className="text-primary text-[10px] font-medium ml-0.5">{gt.bound}</Text>
                </View>
            )}
            {h5Url ? (
                <Pressable onPress={onOpenH5} className="rounded-full px-2 py-0.5 bg-primary/10">
                    <Text className="text-primary text-[10px] font-medium">{gt.enterH5} →</Text>
                </Pressable>
            ) : null}
            {apkUrl ? (
                <Pressable onPress={onOpenApk} className="rounded-full px-2 py-0.5 bg-emerald-500/15">
                    <Text className="text-emerald-400 text-[10px] font-medium">⬇ {gt.installApk}</Text>
                </Pressable>
            ) : null}
        </View>
    ) : (
        <View className="flex-row items-center gap-2">
            {isBound && (
                <View className="flex-row items-center rounded-full px-2.5 py-1 bg-primary/10">
                    <MaterialCommunityIcons name="check-circle" size={14} color={colors.primary} />
                    <Text className="text-primary text-xs font-medium ml-1">{gt.bound}</Text>
                </View>
            )}
            {h5Url ? (
                <Pressable onPress={onOpenH5} className="rounded-full px-2.5 py-1 bg-primary/10">
                    <Text className="text-primary text-xs font-medium">{gt.enterH5} →</Text>
                </Pressable>
            ) : null}
            {apkUrl ? (
                <Pressable onPress={onOpenApk} className="rounded-full px-2.5 py-1 bg-emerald-500/15">
                    <Text className="text-emerald-400 text-xs font-medium">⬇ {gt.installApk}</Text>
                </Pressable>
            ) : null}
        </View>
    );

    if (isSticky) {
        const stickyBg = { paddingTop: insets.top, backgroundColor: BLUR_CONFIG.background(isDark) };
        const row = (
            <View className="flex-row items-center px-4 py-2">
                <Avatar alt={platform.name} className="rounded-full" style={{ width: 36, height: 36 }}>
                    <Avatar.Image source={{ uri: encodeURI(platform.icon) }} />
                </Avatar>
                <Text className="text-base font-bold text-foreground flex-1 ml-3 mr-3" numberOfLines={1}>
                    {platform.name}
                </Text>
                {actionChips}
            </View>
        );

        // Web / Android 不用 BlurView，避免 backdrop-filter 与 bitmap 捕获开销
        if (IS_IOS && !IS_WEB) {
            return (
                <BlurView
                    intensity={BLUR_CONFIG.intensity}
                    tint={isDark ? 'dark' : 'light'}
                    experimentalBlurMethod={BLUR_CONFIG.blurMethod}
                    blurReductionFactor={BLUR_CONFIG.blurReductionFactor}
                    style={stickyBg}>
                    {row}
                </BlurView>
            );
        }

        return <View style={stickyBg}>{row}</View>;
    }

    return (
        <View className="px-4 pb-2" style={{ marginTop: -30 }}>
            <Avatar
                alt={platform.name}
                className="rounded-full border-[3px] border-background"
                style={{ width: 64, height: 64 }}>
                <Avatar.Image source={{ uri: encodeURI(platform.icon) }} />
            </Avatar>
            <View className="flex-row items-center justify-between mt-2">
                <Text className="text-xl font-bold text-foreground flex-1 mr-3" numberOfLines={1}>
                    {platform.name}
                </Text>
                {actionChips}
            </View>
        </View>
    );
});

/** Tab 内容懒加载：仅 mount 当前 Tab */
interface TabPanelProps {
    activeTab: 'activities' | 'hotGames' | 'channels';
    detail: GamePlatformDetail;
    gt: Translations['gamePlatform'];
    colors: ReturnType<typeof useTheme>['colors'];
}

const GamePlatformTabPanel = memo(function GamePlatformTabPanel({
    activeTab,
    detail,
    gt,
    colors,
}: TabPanelProps) {
    if (activeTab === 'activities') {
        return <GameActivityList activities={detail.activities ?? []} gt={gt} />;
    }

    if (activeTab === 'hotGames') {
        return <HotGameList games={detail.games ?? []} />;
    }

    const redChannel = detail.channels?.find((c) => c.type === 1) ?? detail.channels?.[0];
    const enabled = !!redChannel;

    return (
        <View className="px-4 pt-3">
            <PressableFeedback
                isDisabled={!enabled}
                onPress={enabled ? () => openChannel(redChannel.id) : undefined}
                className="bg-card rounded-xl overflow-hidden"
                style={{ opacity: enabled ? 1 : 0.5 }}>
                <View className="flex-row items-center p-4">
                    <View className="w-12 h-12 rounded-xl items-center justify-center bg-red-500/15">
                        <Text className="text-2xl">🧧</Text>
                    </View>
                    <View className="flex-1 ml-3 mr-3">
                        <Text className="text-[15px] font-bold text-foreground">{gt.grabRedPacket}</Text>
                        <Text className="text-[13px] text-muted mt-1" numberOfLines={1}>
                            {gt.grabRedPacketDesc}
                        </Text>
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={20} color={colors.primary} />
                </View>
            </PressableFeedback>
        </View>
    );
});

/** 滚动区主体：memo 隔离吸顶 state，避免 Tab / 账号区随滚动重渲染 */
interface ScrollBodyProps {
    platform: GamePlatform;
    detail: GamePlatformDetail;
    gameInfo: GameUserInfo | null;
    isBound: boolean;
    activeTab: 'activities' | 'hotGames' | 'channels';
    infoRefreshing: boolean;
    itemCount: number | null;
    redPacketCount: number | null;
    itemLogsActivityNo: number;
    gt: Translations['gamePlatform'];
    bt: Translations['backpack'];
    setActiveTab: (tab: 'activities' | 'hotGames' | 'channels') => void;
    onBindPress: () => void;
    onInfoRefresh: () => Promise<void>;
    /** 实验室可注入自定义账号卡片 */
    accountCard?: React.ReactNode;
}

const GamePlatformScrollBody = memo(function GamePlatformScrollBody({
    platform,
    detail,
    gameInfo,
    isBound,
    activeTab,
    infoRefreshing,
    itemCount,
    redPacketCount,
    itemLogsActivityNo,
    gt,
    bt,
    setActiveTab,
    onBindPress,
    onInfoRefresh,
    accountCard,
}: ScrollBodyProps) {
    const { colors } = useTheme();

    const defaultAccountCard = (
        <GameAccountCard
            isBound={isBound}
            gameInfo={gameInfo}
            gt={gt}
            itemCount={itemCount}
            redPacketCount={redPacketCount}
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
    );

    return (
        <>
            <View>
                <View className="px-4">
                    {platform.description ? (
                        <Text className="text-sm leading-5 text-muted mt-1.5">{platform.description}</Text>
                    ) : null}
                </View>
                {accountCard ?? defaultAccountCard}
            </View>

            <View className="bg-background">
                <Tabs
                    value={activeTab}
                    onValueChange={(v) => setActiveTab(v as 'activities' | 'hotGames' | 'channels')}
                    variant="secondary">
                    <Tabs.List className="bg-background px-4 border-b-0">
                        <Tabs.ScrollView scrollAlign="start">
                            <Tabs.Indicator />
                            <Tabs.Trigger value="channels"><Tabs.Label>{gt.channels}</Tabs.Label></Tabs.Trigger>
                            <Tabs.Trigger value="activities"><Tabs.Label>{gt.activities}</Tabs.Label></Tabs.Trigger>
                            {(detail.games?.length ?? 0) > 0 && (
                                <Tabs.Trigger value="hotGames"><Tabs.Label>{gt.hotGames}</Tabs.Label></Tabs.Trigger>
                            )}
                        </Tabs.ScrollView>
                    </Tabs.List>
                </Tabs>
            </View>

            <GamePlatformTabPanel
                activeTab={activeTab}
                detail={detail}
                gt={gt}
                colors={colors}
            />
        </>
    );
});

export interface GamePlatformScrollAreaProps {
    platform: GamePlatform;
    detail: GamePlatformDetail;
    gameInfo: GameUserInfo | null;
    isBound: boolean;
    activeTab: 'activities' | 'hotGames' | 'channels';
    refreshing: boolean;
    infoRefreshing: boolean;
    itemCount: number | null;
    redPacketCount: number | null;
    itemLogsActivityNo: number;
    h5Url: string;
    apkUrl: string;
    gt: Translations['gamePlatform'];
    bt: Translations['backpack'];
    setActiveTab: (tab: 'activities' | 'hotGames' | 'channels') => void;
    onRefresh: () => void;
    onBindPress: () => void;
    onInfoRefresh: () => Promise<void>;
    onOpenH5: () => void;
    onOpenApk: () => void;
    /** 实验室可注入自定义账号卡片 */
    accountCard?: React.ReactNode;
}

/** 带吸顶逻辑的 ScrollView：isSticky 变化不触发 ScrollBody 重渲染 */
export default function GamePlatformScrollArea({
    platform,
    detail,
    gameInfo,
    isBound,
    activeTab,
    refreshing,
    infoRefreshing,
    itemCount,
    redPacketCount,
    itemLogsActivityNo,
    h5Url,
    apkUrl,
    gt,
    bt,
    setActiveTab,
    onRefresh,
    onBindPress,
    onInfoRefresh,
    onOpenH5,
    onOpenApk,
    accountCard,
}: GamePlatformScrollAreaProps) {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const [isSticky, setIsSticky] = useState(false);
    const isStickyRef = useRef(false);
    const headerHeightRef = useRef(0);

    const handleHeaderLayout = useCallback((e: { nativeEvent: { layout: { height: number } } }) => {
        const h = e.nativeEvent.layout.height;
        if (h > 0) headerHeightRef.current = h;
    }, []);

    const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const y = e.nativeEvent.contentOffset.y;
        const stuck = headerHeightRef.current > 0 && y >= headerHeightRef.current;
        if (stuck === isStickyRef.current) return;
        isStickyRef.current = stuck;
        setIsSticky(stuck);
    }, []);

    return (
        <ScrollView
            className="flex-1"
            stickyHeaderIndices={[1]}
            onScroll={handleScroll}
            scrollEventThrottle={IS_WEB || IS_ANDROID ? 100 : 32}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
            }>
            <View onLayout={handleHeaderLayout}>
                <GameBanner banner={platform.banner} name={platform.name} />
            </View>

            <PlatformStickyHeader
                isSticky={isSticky}
                platform={platform}
                isBound={isBound}
                h5Url={h5Url}
                apkUrl={apkUrl}
                gt={gt}
                onOpenH5={onOpenH5}
                onOpenApk={onOpenApk}
            />

            <GamePlatformScrollBody
                platform={platform}
                detail={detail}
                gameInfo={gameInfo}
                isBound={isBound}
                activeTab={activeTab}
                infoRefreshing={infoRefreshing}
                itemCount={itemCount}
                redPacketCount={redPacketCount}
                itemLogsActivityNo={itemLogsActivityNo}
                gt={gt}
                bt={bt}
                setActiveTab={setActiveTab}
                onBindPress={onBindPress}
                onInfoRefresh={onInfoRefresh}
                accountCard={accountCard}
            />

            <View style={{ height: insets.bottom + 20 }} />
        </ScrollView>
    );
}
