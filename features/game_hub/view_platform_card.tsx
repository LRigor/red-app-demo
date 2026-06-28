import { LinearGradient } from 'expo-linear-gradient';
import React, { memo } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { pickI18nJson } from '@/shared/utility/xi18n/pick_json';
import { useLanguage } from '@/shared/hooks/use_language';
import { THEME_GAME_HUB } from './consts';
import type { GamePlatform } from '@/shared/types/game';

interface Props {
    platform: GamePlatform;
    index: number;
    onOpenOnline: () => void;
    onOpenApk: () => void;
}

/** 单个游戏平台卡片：展示 icon / 名称 / 简介 + [● 在线] [⬇ APK] */
export default memo(function ViewPlatformCard({ platform, index, onOpenOnline, onOpenApk }: Props) {
    const { t, locale } = useLanguage();
    const gt = t.gameHub;
    const hasApk = !!platform.apkUrl;
    const iconUri = platform.icon ? encodeURI(platform.icon) : '';
    const description = pickI18nJson(platform.description, locale) ?? platform.description;

    return (
        <Animated.View
            entering={FadeInDown.delay(index * 50).duration(400).springify().damping(16)}
            style={{ flex: 1, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: THEME_GAME_HUB.cardBorder, backgroundColor: THEME_GAME_HUB.cardBg }}>

            {/* 卡片内容 */}
            <View style={{ padding: 14 }}>
                {/* icon + 名称行 */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <View style={{ width: 44, height: 44, borderRadius: 12, overflow: 'hidden', backgroundColor: 'rgba(139,92,246,0.12)', alignItems: 'center', justifyContent: 'center' }}>
                        {iconUri ? (
                            <Image source={{ uri: iconUri }} style={{ width: 44, height: 44, borderRadius: 12 }} />
                        ) : (
                            <Text style={{ fontSize: 22 }}>🎮</Text>
                        )}
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700' }} numberOfLines={1}>{platform.name}</Text>
                        {!!description && (
                            <Text style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11, marginTop: 2 }} numberOfLines={1}>{description}</Text>
                        )}
                    </View>
                </View>

                {/* 操作按钮行 */}
                <View style={{ flexDirection: 'row', gap: 8 }}>
                    {/* [● 在线] */}
                    <Pressable onPress={onOpenOnline} style={{ flex: 1, height: 34, borderRadius: 10, overflow: 'hidden' }}>
                        <LinearGradient
                            colors={['#8B5CF6', '#7c3aed']}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                            style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#4ade80' }} />
                            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{gt.online}</Text>
                        </LinearGradient>
                    </Pressable>

                    {/* [⬇ APK] */}
                    {hasApk && (
                        <Pressable onPress={onOpenApk} style={{ flex: 1, height: 34, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }}>
                            <Text style={{ fontSize: 11 }}>⬇</Text>
                            <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '600' }}>APK</Text>
                        </Pressable>
                    )}
                </View>
            </View>
        </Animated.View>
    );
});
