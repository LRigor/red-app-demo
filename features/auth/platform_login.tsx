import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar, PressableFeedback, Skeleton } from 'heroui-native';
import React from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IS_IOS, IS_WEB } from '@/shared/consts/platform';
import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';
import type { PlatformLoginState } from '@/shared/types/auth';

const SIDE_PADDING = 24;

export default function PlatformLoginSkinDefault({
    f, isDisabled, phonePrefix, currentPlatform, cardWidth, bannerHeight, snapInterval, cardScrollRef, resolveUrl,
    setField, handlePhoneChange, handleSubmit, handleBackPress, handleScrollEnd, handleScroll, navigateTo, handleVisitUrl,
}: PlatformLoginState) {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const { t } = useLanguage();

    const bgBanner = currentPlatform?.banner ? resolveUrl(currentPlatform.banner) : '';

    return (
        <View style={s.root}>
            {bgBanner ? (
                <Image source={{ uri: bgBanner }} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }, IS_WEB ? { filter: 'blur(24px)', transform: [{ scale: 1.1 }] } as any : null]} resizeMode="cover" blurRadius={IS_WEB ? 0 : 25} />
            ) : null}
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,10,20,0.75)' }]} />

            <View style={s.centeredContainer}>
                <View style={[s.navBar, { paddingTop: insets.top }]}>
                    <PressableFeedback onPress={handleBackPress} className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                        <MaterialCommunityIcons name="arrow-left" size={22} color="#FFF" />
                    </PressableFeedback>
                    <Text style={s.navTitle}>{t.auth.platformLogin}</Text>
                    <View className="w-9" />
                </View>

                <KeyboardAvoidingView style={{ flex: 1 }} behavior={IS_IOS ? 'padding' : 'height'} keyboardVerticalOffset={IS_IOS ? 12 : 0}>
                    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
                        {f.loadingPlatforms ? (
                            <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
                                <Skeleton isLoading className="w-full h-[180px] rounded-2xl" />
                                <View style={{ marginTop: 24 }}>
                                    <Skeleton isLoading className="w-32 h-5 rounded-md mb-3" />
                                    <Skeleton isLoading className="w-full h-12 rounded-xl" />
                                    <Skeleton isLoading className="w-full h-12 rounded-xl mt-3" />
                                </View>
                                <Skeleton isLoading className="w-full h-14 rounded-2xl mt-6" />
                            </View>
                        ) : (
                            <>
                                <View style={{ marginTop: 8 }}>
                                    <ScrollView ref={cardScrollRef} horizontal showsHorizontalScrollIndicator={false} snapToInterval={snapInterval} decelerationRate="fast" contentContainerStyle={{ paddingHorizontal: SIDE_PADDING, gap: 16 }} onMomentumScrollEnd={handleScrollEnd} onScroll={handleScroll} scrollEventThrottle={60}>
                                        {f.platforms.map((p) => {
                                            const hasBanner = !!p.banner;
                                            return (
                                                <View key={p.id} style={[s.bannerCard, { width: cardWidth, height: bannerHeight }]}>
                                                    {hasBanner ? <Image source={{ uri: resolveUrl(p.banner) }} style={{ width: cardWidth, height: bannerHeight }} resizeMode="cover" /> : <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
                                                    {!hasBanner && (
                                                        <View style={s.bannerFallback}>
                                                            {p.icon ? <Avatar alt={p.name} style={{ width: 80, height: 80, backgroundColor: 'transparent' }}><Avatar.Image source={{ uri: resolveUrl(p.icon) }} /></Avatar> : <MaterialCommunityIcons name="gamepad-variant" size={60} color="rgba(255,255,255,0.3)" />}
                                                        </View>
                                                    )}
                                                    <View style={s.bannerTag}>
                                                        <BlurView intensity={40} tint="dark" style={s.bannerTagInner}>
                                                            {p.icon ? <Avatar alt={p.name} style={{ width: 18, height: 18, backgroundColor: 'transparent' }}><Avatar.Image source={{ uri: resolveUrl(p.icon) }} /></Avatar> : null}
                                                            <Text style={s.bannerTagText}>{p.name}</Text>
                                                        </BlurView>
                                                    </View>
                                                </View>
                                            );
                                        })}
                                    </ScrollView>

                                    {f.platforms.length > 1 && f.activeIndex > 0 && (
                                        <TouchableOpacity style={[s.arrow, s.arrowLeft, { top: bannerHeight / 2 - 20 }]} activeOpacity={0.7} onPress={() => navigateTo('prev')}>
                                            <MaterialCommunityIcons name="chevron-left" size={30} color="rgba(255,255,255,0.85)" />
                                        </TouchableOpacity>
                                    )}
                                    {f.platforms.length > 1 && f.activeIndex < f.platforms.length - 1 && (
                                        <TouchableOpacity style={[s.arrow, s.arrowRight, { top: bannerHeight / 2 - 20 }]} activeOpacity={0.7} onPress={() => navigateTo('next')}>
                                            <MaterialCommunityIcons name="chevron-right" size={30} color="rgba(255,255,255,0.85)" />
                                        </TouchableOpacity>
                                    )}
                                </View>

                                {f.platforms.length > 1 && (
                                    <View style={s.dotsRow}>
                                        {f.platforms.map((_, i) => <View key={i} style={[s.dot, i === f.activeIndex ? [s.dotActive, { backgroundColor: colors.primary }] : null]} />)}
                                    </View>
                                )}

                                <View style={s.infoPanel}>
                                    <View style={s.infoHeader}>
                                        {currentPlatform?.icon ? (
                                            <Avatar alt={currentPlatform.name} className="rounded-full border-[3px]" style={{ width: 64, height: 64, borderColor: 'rgba(255,255,255,0.15)' }}>
                                                <Avatar.Image source={{ uri: resolveUrl(currentPlatform.icon) }} />
                                            </Avatar>
                                        ) : (
                                            <View style={s.iconPlaceholder}><MaterialCommunityIcons name="gamepad-variant" size={30} color="rgba(255,255,255,0.4)" /></View>
                                        )}
                                        <View style={s.infoHeaderText}>
                                            <Text style={s.platformName} numberOfLines={1}>{currentPlatform?.name || ''}</Text>
                                            {currentPlatform?.url ? (
                                                <TouchableOpacity activeOpacity={0.7} onPress={() => handleVisitUrl(currentPlatform.url)} style={s.visitBtn}>
                                                    <Text style={[s.visitText, { color: colors.primary }]}>{t.gamePlatform.visitPlatform}</Text>
                                                    <MaterialCommunityIcons name="arrow-right" size={14} color={colors.primary} />
                                                </TouchableOpacity>
                                            ) : null}
                                        </View>
                                    </View>
                                    {currentPlatform?.description ? <Text style={s.platformDesc} numberOfLines={3}>{currentPlatform.description}</Text> : null}
                                </View>

                                <View style={s.formSection}>
                                    <Text style={s.formLabel}>{t.auth.enterPhone}</Text>
                                    <View style={s.phoneRow}>
                                        <View style={s.prefixBox}><Text style={s.prefixText}>{phonePrefix}</Text></View>
                                        <TextInput style={s.phoneInput} value={f.phone} onChangeText={handlePhoneChange} placeholder={t.auth.enterPhone} placeholderTextColor="rgba(255,255,255,0.3)" keyboardType="phone-pad" returnKeyType="done" onSubmitEditing={handleSubmit} />
                                    </View>
                                </View>

                                {f.error ? (
                                    <View style={s.errorRow}><MaterialCommunityIcons name="alert-circle-outline" size={14} color="#f87171" /><Text style={s.errorText}>{f.error}</Text></View>
                                ) : null}

                                <View style={s.formSection}>
                                    <TouchableOpacity activeOpacity={0.85} disabled={isDisabled} onPress={handleSubmit}>
                                        {isDisabled ? (
                                            <View style={[s.submitBtn, { backgroundColor: 'rgba(255,255,255,0.08)' }]}><Text style={[s.submitText, { color: 'rgba(255,255,255,0.3)' }]}>{t.auth.platformLogin}</Text></View>
                                        ) : (
                                            <LinearGradient colors={[colors.primary, colors.primary + 'CC']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.submitBtn}>
                                                {f.submitting ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={s.submitText}>{t.auth.platformLogin}</Text>}
                                            </LinearGradient>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}
                    </ScrollView>
                </KeyboardAvoidingView>
            </View>
        </View>
    );
}

const s = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#0a0a14' },
    centeredContainer: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' },
    navBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12 },
    navTitle: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.5 },
    bannerCard: { borderRadius: 12, overflow: 'hidden', backgroundColor: '#1a1a2e' },
    bannerFallback: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
    bannerTag: { position: 'absolute', top: 10, left: 10, borderRadius: 6, overflow: 'hidden' },
    bannerTagInner: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5 },
    bannerTagText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
    arrow: { position: 'absolute', width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
    arrowLeft: { left: 8 },
    arrowRight: { right: 8 },
    dotsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 14 },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)' },
    dotActive: { width: 20, borderRadius: 4 },
    infoPanel: { marginHorizontal: SIDE_PADDING, marginTop: 16, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 16, paddingVertical: 14 },
    infoHeader: { flexDirection: 'row', alignItems: 'center' },
    infoHeaderText: { flex: 1, marginLeft: 14 },
    iconPlaceholder: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 3, borderColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
    platformName: { color: '#FFFFFF', fontSize: 20, fontWeight: '700', letterSpacing: 0.3 },
    platformDesc: { color: 'rgba(255,255,255,0.5)', fontSize: 13, lineHeight: 19, marginTop: 10 },
    visitBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
    visitText: { fontSize: 13, fontWeight: '600' },
    formSection: { paddingHorizontal: SIDE_PADDING, marginTop: 20 },
    formLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 },
    phoneRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    prefixBox: { paddingHorizontal: 16, height: 50, justifyContent: 'center', alignItems: 'center', borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: 'rgba(255,255,255,0.15)' },
    prefixText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
    phoneInput: { flex: 1, height: 50, paddingHorizontal: 16, color: '#FFFFFF', fontSize: 15 },
    errorRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 12, gap: 6, paddingHorizontal: SIDE_PADDING },
    errorText: { color: '#f87171', fontSize: 12 },
    submitBtn: { height: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    submitText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', letterSpacing: 0.5 },
});
