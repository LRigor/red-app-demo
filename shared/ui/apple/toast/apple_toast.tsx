import React, { createContext, useCallback, useContext, useRef, useState } from 'react'; // React 核心 + Hooks
import { View } from 'react-native'; // RN 基础组件
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // 安全区域距离，避免状态栏遮挡

import { DEFAULT_DURATION, MAX_TOASTS, NOTICE_MIN_H, SIMPLE_H, TOAST_GAP } from '@/shared/ui/apple/styles'; // Toast 布局常量

import SimpleToastView from '@/shared/ui/apple/toast/apple_toast_simple'; // 简单 Toast 组件
import NoticeToastView from '@/shared/ui/apple/toast/apple_toast_notice'; // 富通知 Toast 组件

import type { AppleToastAPI, NoticeOptions, NoticeToastItem, ToastItem, ToastOptions, ToastType } from '@/shared/ui/apple/types';

// ─── Context ─────────────────────────────────────────

const AppleToastContext = createContext<AppleToastAPI | null>(null);

/** 获取 AppleToast 方法：toast.success() / toast.error() / toast.warning() / toast.info() / toast.notice() */
export function useAppleToast(): AppleToastAPI {
    const ctx = useContext(AppleToastContext);
    if (!ctx) throw new Error('useAppleToast 必须在 <AppleToastProvider> 内使用');
    return ctx;
}

// ─── Provider ────────────────────────────────────────

export function AppleToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const idCounter = useRef(0); // 自增 ID，确保每个 toast 唯一
    const [heightMap, setHeightMap] = useState<Record<string, number>>({}); // 记录每个 toast 的实际高度

    const reportHeight = (id: string, h: number) => {
        setHeightMap((prev) => (prev[id] === h ? prev : { ...prev, [id]: h }));
    };

    const addSimple = useCallback((type: ToastType, message: string, options?: ToastOptions) => {
        const id = `apple-toast-${++idCounter.current}`;
        const duration = options?.duration ?? DEFAULT_DURATION;
        setToasts((prev) => {
            const next: ToastItem[] = [{ kind: 'simple', id, type, message, duration }, ...prev];
            return next.length > MAX_TOASTS ? next.slice(0, MAX_TOASTS) : next;
        });
    }, []);

    const addNotice = useCallback((options: NoticeOptions) => {
        const id = `apple-toast-${++idCounter.current}`;
        const item: NoticeToastItem = {
            kind: 'notice',
            id,
            type: options.type ?? 'info',
            title: options.title,
            body: options.body,
            closable: options.closable ?? true,
            duration: options.duration ?? 0,
            onPress: options.onPress,
            onClose: options.onClose,
        };
        setToasts((prev) => {
            const next: ToastItem[] = [item, ...prev];
            return next.length > MAX_TOASTS ? next.slice(0, MAX_TOASTS) : next;
        });
    }, []);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
        setHeightMap((prev) => { const next = { ...prev }; delete next[id]; return next; });
    }, []);

    const apiRef = useRef<AppleToastAPI>(null!);
    apiRef.current = {
        success: (msg, opts) => addSimple('success', msg, opts),
        error:   (msg, opts) => addSimple('error', msg, opts),
        warning: (msg, opts) => addSimple('warning', msg, opts),
        info:    (msg, opts) => addSimple('info', msg, opts),
        notice:  (opts) => addNotice(opts),
    };

    const stableApi = useRef<AppleToastAPI>({
        success: (msg, opts) => apiRef.current.success(msg, opts),
        error:   (msg, opts) => apiRef.current.error(msg, opts),
        warning: (msg, opts) => apiRef.current.warning(msg, opts),
        info:    (msg, opts) => apiRef.current.info(msg, opts),
        notice:  (opts) => apiRef.current.notice(opts),
    }).current;

    // 计算每个 toast 的纵向偏移量（堆叠排列）
    let cum = 0;
    const offsets = toasts.map((t) => {
        const y = cum;
        cum += (heightMap[t.id] ?? (t.kind === 'simple' ? SIMPLE_H : NOTICE_MIN_H)) + TOAST_GAP;
        return y;
    });

    const insets = useSafeAreaInsets(); // insets.top = 刘海高度
    const hasInteractive = toasts.some((t) => t.kind === 'notice'); // 有可交互 toast 时需要接收触摸事件

    return (
        <AppleToastContext.Provider value={stableApi}>
            {children}
            {toasts.length > 0 && (
                <View className="absolute left-0 right-0 z-9999 items-center overflow-visible" style={{ top: insets.top + 8 }} pointerEvents={hasInteractive ? 'box-none' : 'none'}>
                    {toasts.map((item, i) =>
                        item.kind === 'simple' ? (
                            <SimpleToastView key={item.id} item={item} offsetY={offsets[i]} onDismiss={removeToast} onHeight={reportHeight} />
                        ) : (
                            <NoticeToastView key={item.id} item={item} offsetY={offsets[i]} onDismiss={removeToast} onHeight={reportHeight} />
                        ),
                    )}
                </View>
            )}
        </AppleToastContext.Provider>
    );
}
