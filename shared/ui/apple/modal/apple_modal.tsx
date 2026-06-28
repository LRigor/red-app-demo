import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'; // React 核心 + Hooks
import { Modal } from 'react-native'; // RN Modal 组件
import {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSpring,
    runOnJS,
    Easing,
} from 'react-native-reanimated'; // Reanimated：UI 线程高性能动画

import { useLanguage } from '@/shared/hooks/use_language'; // 国际化：t.xxx 获取当前语言文案
import { MODAL_ANIM_IN, MODAL_ANIM_OUT } from '@/shared/ui/apple/styles'; // 动画时长常量

import ModalOverlay from '@/shared/ui/apple/modal/apple_modal_overlay'; // 弹框渲染层（读取 isDark）

import type { AppleModalAPI, ConfirmOptions, ModalButton, ShowOptions } from '@/shared/ui/apple/types';

// ─── Context ─────────────────────────────────────────

const AppleModalContext = createContext<AppleModalAPI | null>(null);

/** 获取 AppleModal 方法：modal.show() / modal.confirm() / modal.dismiss() */
export function useAppleModal(): AppleModalAPI {
    const ctx = useContext(AppleModalContext);
    if (!ctx) throw new Error('useAppleModal 必须在 <AppleModalProvider> 内使用');
    return ctx;
}

// ─── Provider ────────────────────────────────────────

export function AppleModalProvider({ children }: { children: React.ReactNode }) {
    const { t } = useLanguage(); // 国际化文案
    const [modalConfig, setModalConfig] = useState<ShowOptions | null>(null);
    const [visible, setVisible] = useState(false);

    const backdropOpacity = useSharedValue(0); // 遮罩层透明度（0→1 渐入）
    const cardScale = useSharedValue(0.75);     // 卡片缩放（0.75→1 弹出）
    const cardOpacity = useSharedValue(0);      // 卡片透明度

    const isAnimating = useRef(false); // 防止退场动画重复触发

    const animateIn = useCallback(() => {
        backdropOpacity.value = withTiming(1, { duration: MODAL_ANIM_IN });
        cardScale.value = withSpring(1, { damping: 18, stiffness: 220, mass: 0.8 });
        cardOpacity.value = withTiming(1, { duration: MODAL_ANIM_IN });
    }, []);

    const animateOut = useCallback((onFinish: () => void) => {
        if (isAnimating.current) return;
        isAnimating.current = true;

        backdropOpacity.value = withTiming(0, { duration: MODAL_ANIM_OUT });
        cardScale.value = withTiming(0.75, { duration: MODAL_ANIM_OUT, easing: Easing.in(Easing.cubic) });
        cardOpacity.value = withTiming(0, { duration: MODAL_ANIM_OUT }, (finished) => {
            if (finished) runOnJS(onFinish)();
        });
    }, []);

    const dismiss = useCallback(() => {
        animateOut(() => {
            setVisible(false);
            setModalConfig(null);
            isAnimating.current = false;
        });
    }, [animateOut]);

    const pendingAnimateIn = useRef(false);

    const show = useCallback((options: ShowOptions) => {
        isAnimating.current = false;
        backdropOpacity.value = 0;
        cardScale.value = 0.75;
        cardOpacity.value = 0;

        setModalConfig(options);
        setVisible(true);
        pendingAnimateIn.current = true;
    }, []);

    useEffect(() => {
        if (visible && pendingAnimateIn.current) {
            pendingAnimateIn.current = false;
            animateIn();
        }
    }, [visible, animateIn]);

    // 提取基本类型，避免将 t 对象放入依赖数组
    const cancelLabel = t.common.cancel;
    const confirmLabel = t.common.confirm;

    const confirm = useCallback((options: ConfirmOptions) => {
        show({
            title: options.title,
            body: options.body,
            buttons: [
                { text: options.cancelText ?? cancelLabel, style: 'cancel', onPress: options.onCancel },
                { text: options.confirmText ?? confirmLabel, style: options.confirmStyle ?? 'default', onPress: options.onConfirm },
            ],
        });
    }, [show, cancelLabel, confirmLabel]);

    const apiRef = useRef<AppleModalAPI>(null!);
    apiRef.current = { show, confirm, dismiss };

    const stableApi = useRef<AppleModalAPI>({
        show: (opts) => apiRef.current.show(opts),
        confirm: (opts) => apiRef.current.confirm(opts),
        dismiss: () => apiRef.current.dismiss(),
    }).current;

    const backdropStyle = useAnimatedStyle(() => ({ opacity: backdropOpacity.value }));
    const cardStyle = useAnimatedStyle(() => ({
        transform: [{ scale: cardScale.value }],
        opacity: cardOpacity.value,
    }));

    const handleBackdropPress = () => {
        if (modalConfig?.backdropClose !== false) dismiss();
    };

    const handleButtonPress = (btn: ModalButton) => {
        btn.onPress?.();
        dismiss();
    };

    return (
        <AppleModalContext.Provider value={stableApi}>
            {children}
            <Modal transparent visible={visible} animationType="none" statusBarTranslucent onRequestClose={handleBackdropPress}>
                {visible && modalConfig && (
                    <ModalOverlay
                        config={modalConfig}
                        backdropStyle={backdropStyle}
                        cardStyle={cardStyle}
                        onBackdropPress={handleBackdropPress}
                        onButtonPress={handleButtonPress}
                        dismiss={dismiss}
                    />
                )}
            </Modal>
        </AppleModalContext.Provider>
    );
}
