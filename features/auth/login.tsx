import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // 图标库
import { LinearGradient } from 'expo-linear-gradient'; // 线性渐变
import { Stack } from 'expo-router'; // 文件路由
import { useThemeColor } from 'heroui-native'; // HeroUI 组件
import React, { memo, useEffect } from 'react';
import { ActivityIndicator, InteractionManager, Pressable, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // 安全区距离
import { useImmer } from 'use-immer'; // 不可变状态管理

import { locales, type Locale } from '@/shared/consts/i18n'; // 语言列表
import { shadow } from '@/shared/utility/xstyle/shadow';
import { getAppVersion } from '@/shared/consts/profile'; // 应用版本号
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { setAccentThemeGlobal, useTheme, type ThemeMode } from '@/shared/hooks/use_theme'; // 主题
import { ACCENT_THEMES } from '@/shared/styles/accent_themes'; // 预设主题风格列表
import { THEME_KEY_ACCENT } from '@/shared/styles/colors'; // 主题强调色 CSS 变量名
import type { LoginPageState } from '@/shared/types/auth'; // 状态类型

/** 主题图标映射 */
const THEME_ICONS: Record<ThemeMode, 'theme-light-dark' | 'white-balance-sunny' | 'moon-waning-crescent'> = {
    auto: 'theme-light-dark',
    light: 'white-balance-sunny',
    dark: 'moon-waning-crescent',
};

/** 光晕呼吸动画（memo 避免父组件重渲染时重建） */
const GlowOrb = memo(function GlowOrb({ size, x, y, color }: { size: number; x: number; y: number; color: string }) {
    const opacity = useSharedValue(0.06);
    const scale = useSharedValue(0.9);

    useEffect(() => {
        opacity.value = withRepeat(withSequence(
            withTiming(0.16, { duration: 3500, easing: Easing.inOut(Easing.ease) }),
            withTiming(0.06, { duration: 3500, easing: Easing.inOut(Easing.ease) }),
        ), -1, true);
        scale.value = withRepeat(withSequence(
            withTiming(1.1, { duration: 4500, easing: Easing.inOut(Easing.ease) }),
            withTiming(0.9, { duration: 4500, easing: Easing.inOut(Easing.ease) }),
        ), -1, true);
        return () => { cancelAnimation(opacity); cancelAnimation(scale); };
    }, [opacity, scale]);

    const animStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ scale: scale.value }],
    }));

    return (
        <Animated.View style={[{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size / 2, backgroundColor: color }, animStyle]} />
    );
});

export default function LoginSkinDefault({
    loading, existingNickname, loginName, setLoginName,
    langPickerMounted, overlayAnimStyle, sheetAnimStyle, openLangPicker, closeLangPicker,
    styleMounted, currentAccent, styleOverlayAnim, styleSheetAnim, openStylePicker, closeStylePicker,
    handleToggleTheme, handleGuestLogin,
}: LoginPageState) {
    const insets = useSafeAreaInsets();
    const { colors, isDark, mode } = useTheme();
    const accent = useThemeColor(THEME_KEY_ACCENT); // 跟随主题风格变化的强调色
    const { locale, t, setLocale } = useLanguage();

    // 延迟到路由转场结束后：挂载光晕 + 三个按钮依次从底部滑入
    const [glowReady, setGlowReady] = useImmer(false);
    const btn1Y = useSharedValue(50);
    const btn1O = useSharedValue(0);
    const btn2Y = useSharedValue(50);
    const btn2O = useSharedValue(0);
    const btn3Y = useSharedValue(50);
    const btn3O = useSharedValue(0);
    const versionO = useSharedValue(0);

    useEffect(() => {
        const ease = Easing.out(Easing.cubic);
        let done = false;
        const run = () => {
            if (done) return;
            done = true;
            setGlowReady(true);
            btn1O.value = withTiming(1, { duration: 600, easing: ease });
            btn1Y.value = withTiming(0, { duration: 650, easing: ease });
            btn2O.value = withDelay(120, withTiming(1, { duration: 600, easing: ease }));
            btn2Y.value = withDelay(120, withTiming(0, { duration: 650, easing: ease }));
            btn3O.value = withDelay(240, withTiming(1, { duration: 600, easing: ease }));
            btn3Y.value = withDelay(240, withTiming(0, { duration: 650, easing: ease }));
            versionO.value = withDelay(400, withTiming(1, { duration: 500 }));
        };
        const task = InteractionManager.runAfterInteractions(run);
        // Web 端 InteractionManager 有时不释放，300ms 后兜底触发
        const timer = setTimeout(run, 300);
        return () => { task.cancel(); clearTimeout(timer); };
    }, [btn1O, btn1Y, btn2O, btn2Y, btn3O, btn3Y, versionO]);

    const btn1Style = useAnimatedStyle(() => ({ opacity: btn1O.value, transform: [{ translateY: btn1Y.value }] }));
    const btn2Style = useAnimatedStyle(() => ({ opacity: btn2O.value, transform: [{ translateY: btn2Y.value }] }));
    const btn3Style = useAnimatedStyle(() => ({ opacity: btn3O.value, transform: [{ translateY: btn3Y.value }] }));
    const versionStyle = useAnimatedStyle(() => ({ opacity: versionO.value }));

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <View className="flex-1 bg-background" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
                {/* 光晕呼吸动画（延迟到转场结束后挂载，避免安卓卡顿） */}
                {glowReady && (
                    <View style={StyleSheet.absoluteFill} pointerEvents="none">
                        <GlowOrb size={220} x={-50} y={120} color={accent} />
                        <GlowOrb size={160} x={200} y={320} color={accent} />
                        <GlowOrb size={130} x={50} y={520} color={colors.primary} />
                    </View>
                )}

                <View className="flex-1 justify-between">
                    {/* 顶部工具栏：语言 + 风格 + 明暗 */}
                    <View className="flex-row justify-end items-center px-4 pt-2 gap-1">
                        <TouchableOpacity activeOpacity={0.6} onPress={openLangPicker} className="flex-row items-center px-3 py-2 rounded-full" style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }}>
                            <Text className="text-sm">{locales[locale].flag}</Text>
                            <Text className="text-xs text-muted ml-1">{locales[locale].label}</Text>
                            <MaterialCommunityIcons name="chevron-down" size={13} color={colors.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.6} onPress={openStylePicker} className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }}>
                            <MaterialCommunityIcons name="palette-outline" size={17} color={colors.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.6} onPress={handleToggleTheme} className="w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }}>
                            <MaterialCommunityIcons name={THEME_ICONS[mode]} size={17} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* 上半部分：Logo + 标题 */}
                    <View className="flex-1 items-center justify-center">
                        <View className="items-center">
                            <View className="w-28 h-28 rounded-full items-center justify-center mb-6" style={{
                                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                                borderWidth: 1.5,
                                borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                            }}>
                                <View className="w-20 h-20 rounded-full items-center justify-center" style={{
                                    backgroundColor: accent + '20',
                                    borderWidth: 1,
                                    borderColor: accent + '30',
                                }}>
                                    <MaterialCommunityIcons name="wallet-giftcard" size={40} color={accent} />
                                </View>
                            </View>
                        </View>

                        <View className="items-center px-7 w-full">
                            <Text className="text-3xl font-bold text-foreground tracking-wide">{t.auth.welcomeBack}</Text>
                            <Text className="text-sm text-muted mt-3 tracking-wider">{t.auth.orLoginWith}</Text>
                            <View className="w-full mt-5">
                                <TextInput
                                    value={loginName}
                                    onChangeText={setLoginName}
                                    placeholder={t.auth.accountPlaceholder}
                                    placeholderTextColor={colors.textSecondary}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    className="px-4 py-4 rounded-2xl text-base"
                                    style={{
                                        backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
                                        color: colors.text,
                                        borderWidth: 1,
                                        borderColor: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.06)',
                                    }}
                                />
                            </View>
                        </View>
                    </View>

                    {/* 下半部分：登录按钮 */}
                    <View className="px-7 pb-4 gap-3.5">
                        <Animated.View style={btn3Style}>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                disabled={loading}
                                onPress={handleGuestLogin}
                                style={[s.glassBtn, {
                                    backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
                                    borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
                                }]}>
                                {loading ? (
                                    <ActivityIndicator size="small" color={accent} />
                                ) : (
                                    <>
                                        <MaterialCommunityIcons name="login" size={20} color={colors.textSecondary} />
                                        <Text className="text-[15px] font-medium text-muted ml-2.5" numberOfLines={1}>
                                            {t.auth.guestLogin}
                                        </Text>
                                    </>
                                )}
                            </TouchableOpacity>
                            <Text className="text-[11px] text-center text-muted mt-1.5 opacity-50">{t.auth.accountPlaceholder}</Text>
                        </Animated.View>

                        <Animated.View style={versionStyle}>
                            <Text className="text-[11px] text-center text-muted mt-3 tracking-widest opacity-40">v{getAppVersion()}</Text>
                        </Animated.View>
                    </View>
                </View>
            </View>

            {/* 语言选择弹层（Reanimated 内联动画，安卓不卡顿） */}
            {langPickerMounted && (
                <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                    <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }, overlayAnimStyle]}>
                        <Pressable style={StyleSheet.absoluteFill} onPress={closeLangPicker} />
                    </Animated.View>
                    <View className="flex-1 justify-end" pointerEvents="box-none">
                        <Animated.View style={[{ borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: Math.max(insets.bottom, 16), paddingTop: 14, paddingHorizontal: 20, backgroundColor: colors.card }, sheetAnimStyle]}>
                            <View className="w-10 h-1 rounded-full self-center mb-4" style={{ backgroundColor: colors.border }} />
                            {(Object.keys(locales) as Locale[]).map((key) => {
                                const isActive = key === locale;
                                return (
                                    <TouchableOpacity
                                        key={key}
                                        activeOpacity={0.7}
                                        onPress={() => { setLocale(key); closeLangPicker(); }}
                                        className="flex-row items-center justify-between py-3.5 px-3 rounded-xl"
                                        style={isActive ? { backgroundColor: accent + '12' } : undefined}>
                                        <View className="flex-row items-center gap-2.5">
                                            <Text className="text-lg">{locales[key].flag}</Text>
                                            <Text className="text-[15px]" style={{ color: isActive ? accent : colors.text, fontWeight: isActive ? '600' : '400' }}>{locales[key].label}</Text>
                                        </View>
                                        {isActive && <MaterialCommunityIcons name="check" size={18} color={accent} />}
                                    </TouchableOpacity>
                                );
                            })}
                        </Animated.View>
                    </View>
                </View>
            )}

            {/* 风格选择弹层 */}
            {styleMounted && (
                <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                    <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }, styleOverlayAnim]}>
                        <Pressable style={StyleSheet.absoluteFill} onPress={closeStylePicker} />
                    </Animated.View>
                    <View className="flex-1 justify-end" pointerEvents="box-none">
                        <Animated.View style={[{ borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: Math.max(insets.bottom, 16), paddingTop: 14, paddingHorizontal: 20, backgroundColor: colors.card }, styleSheetAnim]}>
                            <View className="w-10 h-1 rounded-full self-center mb-3" style={{ backgroundColor: colors.border }} />
                            <Text className="text-sm font-semibold text-foreground mb-3">{t.settings.accentThemeTitle}</Text>
                            <View className="flex-row flex-wrap gap-3">
                                {ACCENT_THEMES.map((theme) => {
                                    const isActive = theme.id === currentAccent;
                                    const label = (t.accentTheme as Record<string, string>)[theme.id] ?? theme.id;
                                    return (
                                        <TouchableOpacity
                                            key={theme.id}
                                            activeOpacity={0.7}
                                            onPress={() => { setAccentThemeGlobal(theme.id); closeStylePicker(); }}
                                            className="items-center"
                                            style={{ width: 60 }}>
                                            <View className="w-11 h-11 rounded-full items-center justify-center" style={{
                                                backgroundColor: theme.preview,
                                                borderWidth: isActive ? 3 : 0,
                                                borderColor: '#FFFFFF',
                                                ...shadow({ color: theme.preview, offsetY: 2, opacity: isActive ? 0.5 : 0, radius: 6 }),
                                                elevation: isActive ? 4 : 0,
                                            }}>
                                                {isActive && <MaterialCommunityIcons name="check" size={18} color="#FFFFFF" />}
                                            </View>
                                            <Text className="text-[11px] mt-1.5 text-center" numberOfLines={1} style={{ color: isActive ? colors.text : colors.textSecondary }}>{label}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </Animated.View>
                    </View>
                </View>
            )}
        </>
    );
}

const s = StyleSheet.create({
    primaryBtn: {
        height: 56,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        ...shadow({ color: '#000000', offsetY: 4, opacity: 0.15, radius: 10 }),
        elevation: 6,
    },
    primaryBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
        marginLeft: 10,
        letterSpacing: 0.5,
    },
    glassBtn: {
        height: 52,
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
    },
});
