import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from 'react';
import { StatusBar, type View } from 'react-native';

import { IS_WEB } from '@/shared/consts/platform';
import { readWebViewportSize } from './read_web_viewport';

/** 应用主动退出全屏时置位，避免 fullscreenchange 重复触发 minimize */
let programmaticExit = false;

export const SHELL_DOM_ID = 'game-floating-fullscreen-shell';
const IMMERSIVE_CLASS = 'game-floating-immersive-fallback';
const IMMERSIVE_STYLE_ID = 'game-floating-immersive-style';

let immersiveStylesInjected = false;

type FullscreenElement = HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void>;
    webkitRequestFullScreen?: () => Promise<void>;
};

/** Web：解析全屏容器 DOM */
export function getGameFullscreenShellElement(ref?: RefObject<View | null>): HTMLElement | null {
    if (typeof document === 'undefined') return null;
    const byId = document.getElementById(SHELL_DOM_ID);
    if (byId) return byId;
    const node = ref?.current as unknown as HTMLElement | null;
    if (node) return node;
    return null;
}

function getShellElement(ref: RefObject<View | null>): HTMLElement | null {
    return getGameFullscreenShellElement(ref);
}

/** 在用户手势同步栈内发起全屏（勿 await，否则 iOS 会丢手势） */
function invokeFullscreenRequest(el: HTMLElement): boolean {
    const target = el as FullscreenElement;
    const req =
        target.requestFullscreen?.bind(target)
        ?? target.webkitRequestFullscreen?.bind(target)
        ?? target.webkitRequestFullScreen?.bind(target);
    if (!req) return false;
    try {
        void req();
        return true;
    } catch {
        return false;
    }
}

/**
 * flushSync 后立即调用：优先 shell，其次 documentElement（部分 iOS 仅认根节点）。
 */
export function requestGameFullscreenSync(ref?: RefObject<View | null>): boolean {
    const shell = getGameFullscreenShellElement(ref);
    if (shell && invokeFullscreenRequest(shell)) return true;
    if (typeof document !== 'undefined') {
        const root = document.documentElement as FullscreenElement;
        if (invokeFullscreenRequest(root)) return true;
    }
    return false;
}

export function isGameFullscreenActive(): boolean {
    if (typeof document === 'undefined') return false;
    const doc = document;
    return !!(doc.fullscreenElement ?? (doc as Document & { webkitFullscreenElement?: Element }).webkitFullscreenElement);
}

/**
 * 是否运行在 PWA standalone（添加到主屏幕后启动）。
 * - Android Chrome：matchMedia('(display-mode: standalone)')
 * - iOS Safari：navigator.standalone
 * standalone 下浏览器 chrome 已隐藏，沉浸兜底就等价于真全屏，无需 API + 无需 scrollTo 收地址栏。
 */
export function isPWAStandalone(): boolean {
    if (!IS_WEB || typeof window === 'undefined') return false;
    const mql = window.matchMedia?.('(display-mode: standalone)');
    if (mql?.matches) return true;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return nav.standalone === true;
}

/**
 * 浏览器是否支持非 video 元素进入 fullscreen。
 * iOS Safari mobile 上 `document.fullscreenEnabled` / `webkitFullscreenEnabled` 都是 false，
 * 调 requestFullscreen 静默失败。再去试 + 弹「点击进入全屏」气泡反而把 cat 点击吞了，
 * 不如直接靠沉浸兜底当全屏。
 */
function canUseElementFullscreen(): boolean {
    if (!IS_WEB || typeof document === 'undefined') return false;
    const doc = document as Document & {
        fullscreenEnabled?: boolean;
        webkitFullscreenEnabled?: boolean;
    };
    return Boolean(doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled);
}

/** 注入 shell 沉浸样式：dvh + safe-area + 禁止壳层 transform（I11/I12） */
function ensureImmersiveStyles(): void {
    if (!IS_WEB || typeof document === 'undefined' || immersiveStylesInjected) return;
    if (document.getElementById(IMMERSIVE_STYLE_ID)) {
        immersiveStylesInjected = true;
        return;
    }
    const style = document.createElement('style');
    style.id = IMMERSIVE_STYLE_ID;
    style.textContent = `
#${SHELL_DOM_ID}.${IMMERSIVE_CLASS},
#${SHELL_DOM_ID}[data-immersive="1"] {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  width: 100% !important;
  height: 100dvh !important;
  min-height: -webkit-fill-available !important;
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  z-index: 99999 !important;
  background: #000 !important;
  transform: none !important;
}
`;
    document.head.appendChild(style);
    immersiveStylesInjected = true;
}

/** API 全屏失败时：fixed + visualViewport 高度（不能替代真全屏，但先铺满可玩区域） */
function applyImmersiveFallbackDom(ref: RefObject<View | null>): void {
    const el = getShellElement(ref);
    if (!el) return;
    ensureImmersiveStyles();
    const { height } = readWebViewportSize();
    el.classList.add(IMMERSIVE_CLASS);
    el.setAttribute('data-immersive', '1');
    el.style.position = 'fixed';
    el.style.top = '0';
    el.style.left = '0';
    el.style.width = '100%';
    el.style.height = `${height}px`;
    el.style.minHeight = '100dvh';
    el.style.zIndex = '99999';
    el.style.backgroundColor = '#000';
    el.style.transform = 'none';
    // iOS Safari 收地址栏的唯一脚本路径：页面可滚 + scrollTo(0, 1)；
    // 所以 scrollTo 必须放在 overflow:hidden 之前，再用 rAF 推迟一帧锁滚动
    if (typeof window !== 'undefined') {
        window.scrollTo(0, 1);
    }
    if (typeof document !== 'undefined') {
        const lockScroll = () => {
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';
        };
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
            window.requestAnimationFrame(lockScroll);
        } else {
            lockScroll();
        }
    }
}

function clearImmersiveFallbackDom(ref: RefObject<View | null>): void {
    const el = getShellElement(ref);
    if (!el) return;
    el.classList.remove(IMMERSIVE_CLASS);
    el.removeAttribute('data-immersive');
    el.style.position = '';
    el.style.top = '';
    el.style.left = '';
    el.style.width = '';
    el.style.height = '';
    el.style.minHeight = '';
    el.style.zIndex = '';
    el.style.backgroundColor = '';
    el.style.transform = '';
    if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
    }
}

/** 进入浏览器全屏 */
export async function enterGameFullscreen(ref: RefObject<View | null>): Promise<boolean> {
    if (!requestGameFullscreenSync(ref)) return false;
    await new Promise((r) => setTimeout(r, 0));
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('resize'));
    }
    return isGameFullscreenActive();
}

/** 退出浏览器全屏 */
export async function exitGameFullscreen(): Promise<void> {
    if (typeof document === 'undefined') return;
    programmaticExit = true;
    const doc = document;
    if (!isGameFullscreenActive()) {
        programmaticExit = false;
        return;
    }
    const exit =
        doc.exitFullscreen?.bind(doc)
        ?? (doc as Document & { webkitExitFullscreen?: () => Promise<void> }).webkitExitFullscreen?.bind(doc);
    if (!exit) {
        programmaticExit = false;
        return;
    }
    try {
        await exit();
    } catch {
        /* 用户已手动退出 */
    } finally {
        setTimeout(() => { programmaticExit = false; }, 0);
    }
}

/** 全屏 + 短暂重试；成功则清除沉浸降级 */
export async function tryEnterGameFullscreenWithRetry(ref: RefObject<View | null>): Promise<boolean> {
    applyImmersiveFallbackDom(ref);
    if (await enterGameFullscreen(ref)) {
        clearImmersiveFallbackDom(ref);
        return true;
    }
    await new Promise((r) => setTimeout(r, 120));
    if (await enterGameFullscreen(ref)) {
        clearImmersiveFallbackDom(ref);
        return true;
    }
    return false;
}

export type GameFullscreenUi = {
    /** 非 API 全屏时的 fixed/dvh 铺满 */
    immersiveFallback: boolean;
    /** 在小猫气泡展示「点击进入全屏」（非独立挡屏层） */
    showFullscreenHint: boolean;
    /** 小猫点击等：用户手势内 requestFullscreen */
    requestFullscreenFromGesture: () => void;
};

/**
 * 游戏全屏/沉浸：优先用户手势 enter；失败则沉浸铺满 +「点击进入全屏」蒙层。
 */
export function useGameFullscreen(
    active: boolean,
    containerRef: RefObject<View | null>,
    onUserExitFullscreen?: () => void,
): GameFullscreenUi {
    const [immersiveFallback, setImmersiveFallback] = useState(false);
    const [showFullscreenHint, setShowFullscreenHint] = useState(false);

    const syncFullscreenState = useCallback(() => {
        if (!IS_WEB || !active) return;
        if (isGameFullscreenActive()) {
            clearImmersiveFallbackDom(containerRef);
            setImmersiveFallback(false);
            setShowFullscreenHint(false);
            return;
        }
        applyImmersiveFallbackDom(containerRef);
        setImmersiveFallback(true);
    }, [active, containerRef]);

    const requestFullscreenFromGesture = useCallback(() => {
        if (!IS_WEB) return;
        requestGameFullscreenSync(containerRef);
        if (typeof window !== 'undefined') {
            window.scrollTo(0, 1);
        }
        void (async () => {
            await new Promise((r) => setTimeout(r, 80));
            if (isGameFullscreenActive()) {
                clearImmersiveFallbackDom(containerRef);
                setImmersiveFallback(false);
                setShowFullscreenHint(false);
                return;
            }
            const ok = await enterGameFullscreen(containerRef);
            if (ok) {
                clearImmersiveFallbackDom(containerRef);
                setImmersiveFallback(false);
                setShowFullscreenHint(false);
            }
        })();
    }, [containerRef]);

    // 激活后先铺满，再尝试自动全屏（Android/桌面可能成功；iOS 常失败 → 出蒙层）
    // PWA standalone：浏览器 chrome 已隐藏，沉浸兜底即真全屏，不再试 API 也不弹蒙层
    useLayoutEffect(() => {
        if (!IS_WEB || !active) {
            setImmersiveFallback(false);
            setShowFullscreenHint(false);
            clearImmersiveFallbackDom(containerRef);
            return;
        }
        ensureImmersiveStyles();
        applyImmersiveFallbackDom(containerRef);
        setImmersiveFallback(true);
        if (isPWAStandalone() || !canUseElementFullscreen()) {
            // standalone：沉浸即全屏；iOS Safari mobile：API 不可能成
            // 两种情况都不试 API，也不弹 fullscreenHint —— 否则 cat 点击会被气泡的 fullscreen 分支吞掉
            return;
        }
        let cancelled = false;
        void (async () => {
            if (isGameFullscreenActive()) {
                clearImmersiveFallbackDom(containerRef);
                setImmersiveFallback(false);
                setShowFullscreenHint(false);
                return;
            }
            const ok = await tryEnterGameFullscreenWithRetry(containerRef);
            if (cancelled) return;
            if (ok || isGameFullscreenActive()) {
                setImmersiveFallback(false);
                setShowFullscreenHint(false);
                return;
            }
            // 提示挂在小猫气泡上，不挡游戏中间
            setShowFullscreenHint(true);
        })();
        return () => { cancelled = true; };
    }, [active, containerRef]);

    useEffect(() => {
        if (!IS_WEB || !active || !showFullscreenHint) return;
        const t = setTimeout(() => setShowFullscreenHint(false), 8000);
        return () => clearTimeout(t);
    }, [active, showFullscreenHint]);

    // iOS：地址栏收起辅助（非 API 全屏时短时尝试）
    // standalone 下没有地址栏，整段 skip
    useEffect(() => {
        if (!IS_WEB || !active || isGameFullscreenActive() || isPWAStandalone()) return;
        let n = 0;
        const id = setInterval(() => {
            if (isGameFullscreenActive() || n++ > 8) {
                clearInterval(id);
                return;
            }
            window.scrollTo(0, 1);
        }, 400);
        return () => clearInterval(id);
    }, [active]);

    useEffect(() => {
        if (!IS_WEB) return;
        if (!active) {
            clearImmersiveFallbackDom(containerRef);
            setImmersiveFallback(false);
            setShowFullscreenHint(false);
            void exitGameFullscreen();
            return;
        }
        const onChange = () => {
            if (isGameFullscreenActive()) {
                clearImmersiveFallbackDom(containerRef);
                setImmersiveFallback(false);
                setShowFullscreenHint(false);
                return;
            }
            if (!programmaticExit && onUserExitFullscreen) {
                onUserExitFullscreen();
            }
        };
        document.addEventListener('fullscreenchange', onChange);
        document.addEventListener('webkitfullscreenchange', onChange);
        return () => {
            document.removeEventListener('fullscreenchange', onChange);
            document.removeEventListener('webkitfullscreenchange', onChange);
            clearImmersiveFallbackDom(containerRef);
            void exitGameFullscreen();
        };
    }, [active, containerRef, onUserExitFullscreen]);

    // visualViewport 变化时刷新沉浸高度（地址栏显隐）
    useEffect(() => {
        if (!IS_WEB || !active) return;
        const apply = () => syncFullscreenState();
        const vv = window.visualViewport;
        vv?.addEventListener('resize', apply);
        vv?.addEventListener('scroll', apply);
        window.addEventListener('resize', apply);
        return () => {
            vv?.removeEventListener('resize', apply);
            vv?.removeEventListener('scroll', apply);
            window.removeEventListener('resize', apply);
        };
    }, [active, syncFullscreenState]);

    useEffect(() => {
        if (IS_WEB || !active) return;
        StatusBar.setHidden(true, 'fade');
        return () => { StatusBar.setHidden(false, 'fade'); };
    }, [active]);

    return { immersiveFallback, showFullscreenHint, requestFullscreenFromGesture };
}
