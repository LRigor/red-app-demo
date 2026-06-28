import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Keyboard, Linking, ScrollView, useWindowDimensions } from 'react-native';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useImmer } from 'use-immer';

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast';
import { openHome } from '@/shared/consts/navigation';
import { IS_WEB } from '@/shared/consts/platform';
import { useLanguage } from '@/shared/hooks/use_language';
import { useUser } from '@/shared/hooks/use_user';
import { ApiError } from '@/service/api';
import { fetchGamePlatforms } from '@/service/api/api_game';
import type { PlatformLoginForm, PlatformLoginState } from '@/shared/types/auth';
import { hapticLight } from '@/shared/utility/xhaptic';
import { sanitizePhoneInput } from '@/shared/utility/xphone';

const SIDE_PADDING = 24;
const CARD_GAP = 16;
const MAX_CONTENT_WIDTH = 480;

export function usePlatformLogin(): PlatformLoginState {
    const { width: screenWidth } = useWindowDimensions();
    const { t } = useLanguage();
    const toast = useAppleToast();
    const { loginWithPlatform } = useUser();

    const [f, setF] = useImmer<PlatformLoginForm>({
        platforms: [], selectedPlatform: null, phone: '',
        loadingPlatforms: true, submitting: false, error: '', activeIndex: 0,
    });

    const cardScrollRef = useRef<ScrollView>(null);
    const contentWidth = Math.min(screenWidth, MAX_CONTENT_WIDTH);
    const cardWidth = contentWidth - SIDE_PADDING * 2;
    const bannerHeight = Math.round(cardWidth * 0.56);
    const snapInterval = cardWidth + CARD_GAP;

    useEffect(() => {
        (async () => {
            try {
                const list = await fetchGamePlatforms();
                setF(d => { d.platforms = list; if (list.length > 0) d.selectedPlatform = list[0]; });
            } catch { }
            setF(d => { d.loadingPlatforms = false; });
        })();
    }, []);

    const phonePrefix = useMemo(() => f.selectedPlatform?.phonePrefix || '+62', [f.selectedPlatform]);
    const currentPlatform = f.platforms[f.activeIndex] || null;
    const isDisabled = f.submitting || !f.selectedPlatform || !f.phone.trim();

    const handleBackPress = () => { hapticLight(); router.back(); };

    const handleSubmit = useCallback(async () => {
        Keyboard.dismiss();
        if (isDisabled || !f.selectedPlatform) return;
        setF(d => { d.error = ''; d.submitting = true; });
        try {
            await loginWithPlatform(f.selectedPlatform.ns, phonePrefix + f.phone.trim());
            toast.success(t.auth.loginSuccess);
            openHome();
        } catch (err) {
            setF(d => { d.error = err instanceof ApiError && err.message ? err.message : t.auth.loginFailed; });
        } finally {
            setF(d => { d.submitting = false; });
        }
    }, [f.phone, f.selectedPlatform, isDisabled, loginWithPlatform, phonePrefix, t.auth.loginFailed, toast]);

    const resolveUrl = (url: string) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        return url;
    };

    const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const snapToIndex = useCallback((offsetX: number) => {
        const idx = Math.round(offsetX / snapInterval);
        const newIndex = Math.max(0, Math.min(idx, f.platforms.length - 1));
        if (newIndex !== f.activeIndex) {
            setF(d => { d.activeIndex = newIndex; d.selectedPlatform = d.platforms[newIndex]; d.error = ''; d.phone = ''; });
        }
        if (IS_WEB) {
            cardScrollRef.current?.scrollTo({ x: newIndex * snapInterval, animated: true });
        }
    }, [f.activeIndex, f.platforms.length, snapInterval]);

    const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (!IS_WEB) return;
        const offsetX = e.nativeEvent.contentOffset.x;
        if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = setTimeout(() => { snapToIndex(offsetX); }, 120);
    }, [snapToIndex]);

    const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const idx = Math.round(e.nativeEvent.contentOffset.x / snapInterval);
        const newIndex = Math.max(0, Math.min(idx, f.platforms.length - 1));
        setF(d => { d.activeIndex = newIndex; d.selectedPlatform = d.platforms[newIndex]; d.error = ''; d.phone = ''; });
    };

    const navigateTo = (direction: 'prev' | 'next') => {
        hapticLight();
        const newIndex = direction === 'prev' ? Math.max(0, f.activeIndex - 1) : Math.min(f.platforms.length - 1, f.activeIndex + 1);
        setF(d => { d.activeIndex = newIndex; d.selectedPlatform = d.platforms[newIndex]; d.error = ''; d.phone = ''; });
        cardScrollRef.current?.scrollTo({ x: newIndex * snapInterval, animated: true });
    };

    const handlePhoneChange = useCallback((raw: string) => {
        setF(d => { d.phone = sanitizePhoneInput(raw, phonePrefix); });
    }, [phonePrefix, setF]);

    const handleVisitUrl = (url: string) => {
        if (url) Linking.openURL(url.startsWith('http') ? url : `https://${url}`);
    };

    return {
        f, isDisabled, phonePrefix, currentPlatform, cardWidth, bannerHeight, snapInterval, cardScrollRef, resolveUrl,
        setField: setF, handlePhoneChange, handleSubmit, handleBackPress, handleScrollEnd, handleScroll, navigateTo, handleVisitUrl,
    };
}
