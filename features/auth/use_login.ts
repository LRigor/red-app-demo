import { useCallback, useEffect } from 'react';
import { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'; // 动画库
import { useImmer } from 'use-immer'; // 不可变状态管理

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast'; // Toast 提示
import { openEmailLogin, openHome, openPlatformLogin } from '@/shared/consts/navigation'; // 路由跳转
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { getAccentId, onAccentChange, useTheme, type ThemeMode } from '@/shared/hooks/use_theme'; // 主题
import { useUser } from '@/shared/hooks/use_user'; // 认证上下文
import { STORAGE_KEY_LAST_NICKNAME } from '@/shared/consts/storage_keys'; // 上次登录昵称
import { useSetting } from '@/service/db/settings_repo'; // 响应式读取 KV
import { ApiError } from '@/service/api'; // API 错误类
import type { LoginPageState } from '@/shared/types/auth'; // 状态类型

/** 主题模式循环顺序 */
const THEME_CYCLE: ThemeMode[] = ['auto', 'light', 'dark'];

export function useLogin(): LoginPageState {
    const { mode, setMode } = useTheme();
    const { t } = useLanguage();
    const toast = useAppleToast();
    const { loginAsGuest } = useUser();
    const lastNickname = useSetting(STORAGE_KEY_LAST_NICKNAME);
    const [loading, setLoading] = useImmer(false);
    const [loginName, setLoginName] = useImmer(lastNickname || '');

    // ── 语言选择面板（Reanimated 驱动，避免安卓 Modal 卡顿） ──
    const [langPickerMounted, setLangPickerMounted] = useImmer(false);
    const langOverlayOpacity = useSharedValue(0);
    const langSheetTranslateY = useSharedValue(300);

    const openLangPicker = useCallback(() => {
        setLangPickerMounted(true);
        langOverlayOpacity.value = withTiming(1, { duration: 200 });
        langSheetTranslateY.value = withTiming(0, { duration: 280, easing: Easing.out(Easing.ease) });
    }, [langOverlayOpacity, langSheetTranslateY]);

    const closeLangPicker = useCallback(() => {
        langOverlayOpacity.value = withTiming(0, { duration: 180 });
        langSheetTranslateY.value = withTiming(300, { duration: 220, easing: Easing.in(Easing.ease) }, () => {
            runOnJS(setLangPickerMounted)(false);
        });
    }, [langOverlayOpacity, langSheetTranslateY]);

    const overlayAnimStyle = useAnimatedStyle(() => ({ opacity: langOverlayOpacity.value }));
    const sheetAnimStyle = useAnimatedStyle(() => ({ transform: [{ translateY: langSheetTranslateY.value }] }));

    // ── 风格选择面板（与语言面板同样用 Reanimated） ──
    const [styleMounted, setStyleMounted] = useImmer(false);
    const styleOverlay = useSharedValue(0);
    const styleSheet = useSharedValue(400);
    const [currentAccent, setCurrentAccent] = useImmer(getAccentId);

    useEffect(() => onAccentChange(setCurrentAccent), []);

    const openStylePicker = useCallback(() => {
        setStyleMounted(true);
        styleOverlay.value = withTiming(1, { duration: 200 });
        styleSheet.value = withTiming(0, { duration: 280, easing: Easing.out(Easing.ease) });
    }, [styleOverlay, styleSheet]);

    const closeStylePicker = useCallback(() => {
        styleOverlay.value = withTiming(0, { duration: 180 });
        styleSheet.value = withTiming(400, { duration: 220, easing: Easing.in(Easing.ease) }, () => {
            runOnJS(setStyleMounted)(false);
        });
    }, [styleOverlay, styleSheet]);

    const styleOverlayAnim = useAnimatedStyle(() => ({ opacity: styleOverlay.value }));
    const styleSheetAnim = useAnimatedStyle(() => ({ transform: [{ translateY: styleSheet.value }] }));

    // ── 主题模式循环切换 ──
    const handleToggleTheme = useCallback(() => {
        const idx = THEME_CYCLE.indexOf(mode);
        const next = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
        setMode(next);
    }, [mode, setMode]);

    // ── 登录 ──
    const handleGuestLogin = useCallback(async () => {
        if (loading) return;
        const trimmed = loginName.trim();
        if (!trimmed) {
            toast.error(t.auth.accountPlaceholder);
            return;
        }
        setLoading(true);
        try {
            await loginAsGuest(trimmed);
            toast.success(t.auth.loginSuccess);
            openHome();
        } catch (error) {
            const msg = error instanceof ApiError && error.message ? error.message : t.auth.loginSuccess;
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    }, [loading, loginAsGuest, loginName, t.auth.accountPlaceholder, t.auth.loginSuccess, toast]);

    const handlePlatformLogin = () => { openPlatformLogin(); };
    const handleEmailLogin = () => { openEmailLogin(); };

    return {
        loading,
        existingNickname: lastNickname || null,
        loginName,
        setLoginName,
        langPickerMounted, overlayAnimStyle, sheetAnimStyle, openLangPicker, closeLangPicker,
        styleMounted, currentAccent, styleOverlayAnim, styleSheetAnim, openStylePicker, closeStylePicker,
        handleToggleTheme, handleGuestLogin, handlePlatformLogin, handleEmailLogin,
    };
}
