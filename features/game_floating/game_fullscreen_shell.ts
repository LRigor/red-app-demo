import type { RefObject } from 'react';
import type { View } from 'react-native';

import {
    enterGameFullscreen,
    requestGameFullscreenSync,
    SHELL_DOM_ID,
    tryEnterGameFullscreenWithRetry,
} from './use_game_fullscreen';

let activeShellRef: RefObject<View | null> = { current: null };
/** openPlatform 点击栈：shell DOM 挂载后立即再试一次同步全屏 */
let pendingGestureFullscreen = false;

export function markPendingGestureFullscreen(): void {
    pendingGestureFullscreen = true;
}

/** shell 挂上 nativeID 后由 ViewGameFullscreenSession 调用 */
export function consumePendingGestureFullscreenOnShell(): boolean {
    if (!pendingGestureFullscreen || typeof document === 'undefined') return false;
    const el = document.getElementById(SHELL_DOM_ID);
    if (!el) return false;
    pendingGestureFullscreen = false;
    return requestGameFullscreenSync(activeShellRef);
}

/** 注册当前激活的全屏 shell（由 ViewGameFullscreenSession 在 active 时调用） */
export function setActiveGameFullscreenShellRef(ref: RefObject<View | null> | null): void {
    activeShellRef = ref ?? { current: null };
}

/** flushSync 后同一用户手势栈内同步 requestFullscreen（I10，勿 await） */
export function requestActiveGameFullscreenSync(): boolean {
    return requestGameFullscreenSync(activeShellRef);
}

/** 异步重试全屏（手势栈已结束后补试，不挡同步调用） */
export async function enterActiveGameFullscreenFromGesture(): Promise<boolean> {
    return tryEnterGameFullscreenWithRetry(activeShellRef);
}

/** 蒙层点击等二次用户手势 */
export async function enterActiveGameFullscreenFromTap(): Promise<boolean> {
    return enterGameFullscreen(activeShellRef);
}
