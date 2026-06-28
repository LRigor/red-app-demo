import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { memo, useCallback, useState } from 'react';
import { Image, Linking, Modal, Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Clipboard from 'expo-clipboard'; // 剪贴板

import { useLanguage } from '@/shared/hooks/use_language';
import { hapticLight } from '@/shared/utility/xhaptic';
import type { GamePlatform } from '@/shared/types/game';

interface Props {
    visible: boolean;
    platform: GamePlatform | null;
    onClose: () => void;
}

/** APK 下载弹框：平台主题风格，展示下载链接 + 复制 + 一键下载 */
export default memo(function ViewApkModal({ visible, platform, onClose }: Props) {
    const { t } = useLanguage();
    const gt = t.gameHub;
    const [copied, setCopied] = useState(false);

    const apkUrl = platform?.apkUrl ?? '';
    const bannerUri = platform?.banner ? encodeURI(platform.banner) : '';
    const iconUri = platform?.icon ? encodeURI(platform.icon) : '';

    const handleCopy = useCallback(async () => {
        if (!apkUrl) return;
        hapticLight();
        await Clipboard.setStringAsync(apkUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }, [apkUrl]);

    const handleDownload = useCallback(() => {
        if (!apkUrl) return;
        hapticLight();
        void Linking.openURL(apkUrl);
    }, [apkUrl]);

    if (!platform) return null;

    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
            <Pressable onPress={onClose} style={{ flex: 1 }}>
                <Animated.View entering={FadeIn.duration(200)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 }}>
                    <Pressable onPress={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 360 }}>
                        <Animated.View entering={FadeInDown.duration(250)} style={{ borderRadius: 24, overflow: 'hidden', backgroundColor: '#1a1028', borderWidth: 1, borderColor: 'rgba(139,92,246,0.25)' }}>

                    {/* 顶部 Banner 区域 */}
                    <View style={{ height: 140, overflow: 'hidden' }}>
                        {bannerUri ? (
                            <Image source={{ uri: bannerUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                        ) : (
                            <LinearGradient colors={['#2d1b69', '#1a1028']} style={{ flex: 1 }} />
                        )}
                        {/* 渐变遮罩 */}
                        <LinearGradient colors={['transparent', 'rgba(26,16,40,0.85)', '#1a1028']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 80 }} />
                        {/* 关闭按钮 */}
                        <Pressable onPress={onClose} style={{ position: 'absolute', top: 12, right: 12, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}>
                            <MaterialCommunityIcons name="close" size={18} color="#fff" />
                        </Pressable>
                    </View>

                    {/* icon + 平台名 */}
                    <View style={{ alignItems: 'center', marginTop: -36, paddingHorizontal: 20 }}>
                        <View style={{ width: 68, height: 68, borderRadius: 34, borderWidth: 3, borderColor: '#1a1028', overflow: 'hidden', backgroundColor: '#2d1b69' }}>
                            {iconUri ? (
                                <Image source={{ uri: iconUri }} style={{ width: '100%', height: '100%' }} />
                            ) : (
                                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                    <Text style={{ fontSize: 28 }}>🎮</Text>
                                </View>
                            )}
                        </View>
                        <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', marginTop: 10, textAlign: 'center' }} numberOfLines={1}>
                            ✦ {platform.name} ✦
                        </Text>
                    </View>

                    {/* 描述 */}
                    <View style={{ paddingHorizontal: 20, marginTop: 14 }}>
                        <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, fontWeight: '600', textAlign: 'center' }}>{gt.apkModalTitle}</Text>
                        <Text style={{ color: 'rgba(255,255,255,0.45)', fontSize: 12, textAlign: 'center', marginTop: 4 }}>{gt.apkModalDesc}</Text>
                    </View>

                    {/* APK 链接展示 + 复制 */}
                    <View style={{ marginHorizontal: 20, marginTop: 16, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(139,92,246,0.15)', padding: 12 }}>
                        <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginBottom: 6 }}>APK</Text>
                        <Text style={{ color: '#fff', fontSize: 12, lineHeight: 18 }} numberOfLines={2} selectable>{apkUrl}</Text>
                        <Pressable
                            onPress={handleCopy}
                            style={{ alignSelf: 'flex-end', marginTop: 8, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, backgroundColor: copied ? 'rgba(16,185,129,0.2)' : 'rgba(139,92,246,0.2)' }}>
                            <Text style={{ color: copied ? '#10b981' : '#8B5CF6', fontSize: 12, fontWeight: '700' }}>
                                {copied ? `✓ ${gt.apkModalCopied}` : `📋 ${gt.apkModalCopy}`}
                            </Text>
                        </Pressable>
                    </View>

                    {/* 下载按钮 */}
                    <View style={{ paddingHorizontal: 20, marginTop: 18, paddingBottom: 20 }}>
                        <Pressable onPress={handleDownload}>
                            <LinearGradient
                                colors={['#a78bfa', '#8B5CF6', '#7c3aed']}
                                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                                style={{ height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}>
                                <MaterialCommunityIcons name="download" size={20} color="#fff" />
                                <Text style={{ color: '#fff', fontSize: 15, fontWeight: '800' }}>{gt.apkModalDownload}</Text>
                            </LinearGradient>
                        </Pressable>
                        <Pressable onPress={handleDownload} style={{ marginTop: 12, alignItems: 'center' }}>
                            <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>{gt.apkModalBrowser}</Text>
                        </Pressable>
                    </View>
                    </Animated.View>
                    </Pressable>
                </Animated.View>
            </Pressable>
        </Modal>
    );
});
