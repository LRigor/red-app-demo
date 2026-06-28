import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { memo } from 'react';
import { Image, Modal, Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { useLanguage } from '@/shared/hooks/use_language';
import type { GamePlatform } from '@/shared/types/game';

interface Props {
    visible: boolean;
    platform: GamePlatform | null;
    onClose: () => void;
}

export default memo(function ViewOnlineModal({ visible, platform, onClose }: Props) {
    const { t } = useLanguage();

    if (!platform) return null;

    const bannerUri = platform.banner ? encodeURI(platform.banner) : '';
    const iconUri = platform.icon ? encodeURI(platform.icon) : '';

    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
            <Pressable onPress={onClose} style={{ flex: 1 }}>
                <Animated.View entering={FadeIn.duration(180)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 }}>
                    <Pressable onPress={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 360 }}>
                        <Animated.View entering={FadeInDown.duration(240)} style={{ borderRadius: 24, overflow: 'hidden', backgroundColor: '#1a1028', borderWidth: 1, borderColor: 'rgba(139,92,246,0.25)' }}>
                            <View style={{ height: 132, overflow: 'hidden' }}>
                                {bannerUri ? (
                                    <Image source={{ uri: bannerUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                                ) : (
                                    <LinearGradient colors={['#2d1b69', '#1a1028']} style={{ flex: 1 }} />
                                )}
                                <LinearGradient colors={['transparent', 'rgba(26,16,40,0.9)', '#1a1028']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 76 }} />
                                <Pressable onPress={onClose} style={{ position: 'absolute', top: 12, right: 12, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}>
                                    <MaterialCommunityIcons name="close" size={18} color="#fff" />
                                </Pressable>
                            </View>

                            <View style={{ alignItems: 'center', marginTop: -34, paddingHorizontal: 20 }}>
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
                                    {t.gameHub.onlineModalTitle}
                                </Text>
                                <Text style={{ color: 'rgba(255,255,255,0.55)', fontSize: 12, marginTop: 4, textAlign: 'center' }} numberOfLines={2}>
                                    {platform.name}
                                </Text>
                            </View>

                            <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 20 }}>
                                <Text style={{ color: 'rgba(255,255,255,0.72)', fontSize: 13, lineHeight: 19, textAlign: 'center' }}>
                                    {t.gameHub.onlineModalDesc}
                                </Text>

                                <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
                                    <Pressable onPress={onClose} style={{ flex: 1, height: 46, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' }}>
                                        <Text style={{ color: 'rgba(255,255,255,0.82)', fontSize: 14, fontWeight: '700' }}>{t.common.cancel}</Text>
                                    </Pressable>
                                    <Pressable onPress={onClose} style={{ flex: 1, height: 46, borderRadius: 14, overflow: 'hidden' }}>
                                        <LinearGradient colors={['#a78bfa', '#8B5CF6', '#7c3aed']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                            <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800' }}>{t.gameHub.onlineModalVisit}</Text>
                                        </LinearGradient>
                                    </Pressable>
                                </View>
                            </View>
                        </Animated.View>
                    </Pressable>
                </Animated.View>
            </Pressable>
        </Modal>
    );
});
