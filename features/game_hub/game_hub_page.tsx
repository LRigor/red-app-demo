import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useSWR from 'swr';

import { SWR_GAME_PLATFORMS } from '@/shared/consts/swr_keys';
import { useLanguage } from '@/shared/hooks/use_language';
import { FLOATING_TAB_BAR_HEIGHT } from '@/shared/styles/tab_bar';
import type { GamePlatform } from '@/shared/types/game';
import { fetchGamePlatforms } from '@/service/api/api_game';
import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast';

import { GRID_COLUMNS, GRID_GAP, THEME_GAME_HUB } from './consts';
import ViewPlatformCard from './view_platform_card';
import ViewApkModal from './view_apk_modal';
import ViewOnlineModal from './view_online_modal';

const PADDING_H = 16;

/** æ¸¸æˆä¸­å¿ƒé¡µé¢ï¼šåˆ—è¡¨å±•ç¤ºæ‰€æœ‰å¹³å° + åŠ¨æ„ŸèƒŒæ™¯ */
export default function GameHubPage() {
    const insets = useSafeAreaInsets();
    const { t } = useLanguage();
    const gt = t.gameHub;
    const toast = useAppleToast();

    // æ‹‰å–å¹³å°åˆ—è¡¨
    const { data: platforms, isLoading, isValidating, mutate } = useSWR(SWR_GAME_PLATFORMS, fetchGamePlatforms);

    // APK å¼¹æ¡†
    const [apkTarget, setApkTarget] = useState<GamePlatform | null>(null);
    const [onlineTarget, setOnlineTarget] = useState<GamePlatform | null>(null);

    const activePlatforms = useMemo(() => (platforms ?? []).filter((p) => p.h5Url || p.url), [platforms]);
    const onlineCount = activePlatforms.length;

    // åˆ·æ–°æŒ‰é’®æ—‹è½¬åŠ¨ç”» + å¡ç‰‡é‡æ’­åŠ¨ç”»
    const refreshSpin = useSharedValue(0);
    const spinCount = useRef(0);
    const [animKey, setAnimKey] = useState(0);
    const refreshAnimStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${refreshSpin.value}deg` }] }));

    const handleRefresh = useCallback(() => {
        spinCount.current += 1;
        refreshSpin.value = withTiming(spinCount.current * 360, { duration: 600, easing: Easing.out(Easing.cubic) });
        setAnimKey((k) => k + 1);
        void mutate().then(() => toast.success(gt.refreshed));
    }, [mutate, refreshSpin, gt.refreshed, toast]);

    const handleOpenOnline = useCallback((p: GamePlatform) => { setOnlineTarget(p); }, []);
    const handleCloseOnline = useCallback(() => { setOnlineTarget(null); }, []);
    const handleOpenApk = useCallback((p: GamePlatform) => { setApkTarget(p); }, []);
    const handleCloseApk = useCallback(() => { setApkTarget(null); }, []);

    // æ¯è¡Œ 2 ä¸ªå¡ç‰‡ä¸ºä¸€ç»„ render
    const rows = useMemo(() => {
        const result: GamePlatform[][] = [];
        for (let i = 0; i < activePlatforms.length; i += GRID_COLUMNS) {
            result.push(activePlatforms.slice(i, i + GRID_COLUMNS));
        }
        return result;
    }, [activePlatforms]);

    const renderRow = useCallback(({ item: row, index: rowIndex }: { item: GamePlatform[]; index: number }) => (
        <View style={{ flexDirection: 'row', gap: GRID_GAP, paddingHorizontal: PADDING_H, marginBottom: GRID_GAP }}>
            {row.map((p, colIdx) => (
                <ViewPlatformCard
                    key={`${p.ns}-${animKey}`}
                    platform={p}
                    index={rowIndex * GRID_COLUMNS + colIdx}
                    onOpenOnline={() => handleOpenOnline(p)}
                    onOpenApk={() => handleOpenApk(p)}
                />
            ))}
            {row.length < GRID_COLUMNS && <View style={{ flex: 1 }} />}
        </View>
    ), [handleOpenOnline, handleOpenApk, animKey]);

    return (
        <View style={{ flex: 1, backgroundColor: THEME_GAME_HUB.pageBg }}>
            {/* é¡¶éƒ¨å…‰æ™•æ¸å˜èƒŒæ™¯ */}
            <LinearGradient
                colors={[...THEME_GAME_HUB.pageGlow]}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 360 }}
            />

            {/* è£…é¥°å…‰æ–‘ */}
            <Animated.View entering={FadeIn.duration(600)} style={{ position: 'absolute', top: 40, right: -30, width: 170, height: 170, borderRadius: 85, backgroundColor: 'rgba(139,92,246,0.08)' }} />
            <Animated.View entering={FadeIn.delay(200).duration(600)} style={{ position: 'absolute', top: 180, left: -20, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(236,72,153,0.06)' }} />
            <Animated.View entering={FadeIn.delay(400).duration(600)} style={{ position: 'absolute', top: 120, right: 60, width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(245,158,11,0.06)' }} />

            <FlatList
                data={rows}
                renderItem={renderRow}
                keyExtractor={(_, i) => String(i)}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: FLOATING_TAB_BAR_HEIGHT + Math.max(insets.bottom, 34) + 16 }}
                refreshControl={<RefreshControl refreshing={isValidating && !isLoading} onRefresh={handleRefresh} tintColor="#8B5CF6" />}
                ListHeaderComponent={
                    <View style={{ paddingTop: Math.max(insets.top, 20) + 16, paddingHorizontal: PADDING_H, paddingBottom: 20 }}>
                        {/* å“ç‰Œæ ‡é¢˜ */}
                        <Animated.View entering={FadeInDown.delay(100).duration(500)}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                <Text style={{ fontSize: 18 }}>🧧</Text>
                                <Text style={{ color: THEME_GAME_HUB.heroText, fontSize: 22, fontWeight: '900', letterSpacing: 0.5 }}>
                                    {gt.brandName}
                                </Text>
                            </View>
                            <Text style={{ color: THEME_GAME_HUB.heroSubText, fontSize: 15, fontWeight: '600', marginTop: 2 }}>{gt.title}</Text>
                        </Animated.View>

                        {/* åœ¨çº¿æ•°é‡ + è£…é¥° */}
                        <Animated.View entering={FadeInDown.delay(250).duration(500)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#4ade80' }} />
                                <Text style={{ color: THEME_GAME_HUB.heroMutedText, fontSize: 13, fontWeight: '500' }}>
                                    {gt.subtitle(onlineCount)}
                                </Text>
                            </View>
                            <Pressable onPress={handleRefresh} hitSlop={12}>
                                <Animated.View style={refreshAnimStyle}>
                                    <MaterialCommunityIcons name="refresh" size={22} color="rgba(139,92,246,0.5)" />
                                </Animated.View>
                            </Pressable>
                        </Animated.View>
                    </View>
                }
                ListEmptyComponent={
                    isLoading ? (
                        <View style={{ paddingTop: 80, alignItems: 'center' }}>
                            <ActivityIndicator size="large" color="#8B5CF6" />
                            <Text style={{ color: 'rgba(255,255,255,0.4)', marginTop: 12, fontSize: 13 }}>{gt.loading}</Text>
                        </View>
                    ) : (
                        <View style={{ paddingTop: 80, alignItems: 'center' }}>
                            <MaterialCommunityIcons name="gamepad-variant-outline" size={56} color="rgba(255,255,255,0.15)" />
                            <Text style={{ color: 'rgba(255,255,255,0.4)', marginTop: 12, fontSize: 14 }}>{gt.empty}</Text>
                            <Text style={{ color: 'rgba(255,255,255,0.25)', marginTop: 4, fontSize: 12 }}>{gt.emptyHint}</Text>
                            <Pressable onPress={handleRefresh} style={{ marginTop: 16, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 999, backgroundColor: 'rgba(139,92,246,0.15)' }}>
                                <Text style={{ color: '#8B5CF6', fontWeight: '600', fontSize: 13 }}>{gt.loadFailed}</Text>
                            </Pressable>
                        </View>
                    )
                }
            />

            {/* APK ä¸‹è½½å¼¹æ¡† */}
            <ViewApkModal visible={!!apkTarget} platform={apkTarget} onClose={handleCloseApk} />
            <ViewOnlineModal visible={!!onlineTarget} platform={onlineTarget} onClose={handleCloseOnline} />
        </View>
    );
}


