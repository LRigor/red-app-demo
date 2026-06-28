import { Dimensions } from 'react-native';

import { IS_WEB } from '@/shared/consts/platform';
import type { GamePlatform } from '@/shared/types/game';

export { readWebViewportSize } from './read_web_viewport';

export type GameScreenLayout = 'landscape' | 'portrait';

export type { GameViewportSize } from './read_web_viewport';

/** 解析平台横竖版配置，缺省横版（与现网一致） */
export function getGameScreenLayout(platform: GamePlatform): GameScreenLayout {
    return platform.screenLayout === 'portrait' ? 'portrait' : 'landscape';
}

export function isGameLandscape(platform: GamePlatform): boolean {
    return getGameScreenLayout(platform) === 'landscape';
}

/** Web 视口是否为竖屏（宽 < 高） */
export function isWebViewportPortrait(windowW: number, windowH: number): boolean {
    return windowW < windowH;
}

/**
 * Web 端小猫是否需要 rotate(90deg)：
 * 仅「横版游戏 + 竖屏视口」一种情形旋转（H5 自旋 90° CW 把 landscape 内容塞到 portrait 容器）。
 * 对竖版游戏：CSS 容器恒为 portrait 形状（即使用户横持手机也是 letterbox 居中的 portrait 卡），
 * 用户对 cat 的期望就是「左上、不旋转」，**不**做对称化。
 */
export function shouldWebRotateCat(
    platform: GamePlatform,
    windowW?: number,
    windowH?: number,
): boolean {
    if (!IS_WEB || !isGameLandscape(platform)) return false;
    const w = windowW ?? Dimensions.get('window').width;
    const h = windowH ?? Dimensions.get('window').height;
    return isWebViewportPortrait(w, h);
}

/** Native 或 Web 小猫是否附加 90° 旋转 */
export function shouldRotateCat(
    platform: GamePlatform,
    windowW?: number,
    windowH?: number,
): boolean {
    if (!IS_WEB && isGameLandscape(platform)) return true;
    return shouldWebRotateCat(platform, windowW, windowH);
}

/** 小猫拖拽边界：外层视口坐标系，不对调宽高 */
export function getGameViewSize(
    windowW: number,
    windowH: number,
    _platform: GamePlatform,
): { viewW: number; viewH: number } {
    return { viewW: windowW, viewH: windowH };
}

export type CatSafeAreaInsets = { top: number; left: number; right: number; bottom: number };

/** 与 view_game_controls CAT_SIZE 一致 */
export const FLOATING_CAT_SIZE = 46;

/** 视口横竖缓存键（竖屏/横屏各记一份拖位；v2 修正竖屏锚点） */
export function getCatLayoutCacheKey(
    platformNs: number,
    windowW: number,
    windowH: number,
): string {
    const layout = isWebViewportPortrait(windowW, windowH) ? 'portrait' : 'landscape';
    return `${platformNs}:${layout}:v2`;
}

/**
 * 默认猫位：
 *   - 横版游戏 + 竖屏视口（cocos2d 自旋 90° CW）→ 游戏逻辑 (0,0) 映射到**手机物理右上**，
 *     叠 rotate(90deg) origin center 后，(x,y) 即可见盒子左上角。
 *   - 其余（横版+横屏 / 竖版（任一视口）/ Native locked landscape）→ 游戏 (0,0) = **手机物理左上**。
 * 关键：竖版游戏的容器始终是 portrait 卡（即使横持手机也是 letterbox 居中），用户期望 cat 永远左上不转。
 */
export function getDefaultCatPosition(
    _viewW: number,
    _viewH: number,
    edge: number,
    insets: CatSafeAreaInsets,
    platform: GamePlatform,
    windowW: number,
    windowH: number,
): { x: number; y: number } {
    if (IS_WEB && shouldWebRotateCat(platform, windowW, windowH)) {
        return {
            x: windowW - edge - insets.right - FLOATING_CAT_SIZE,
            y: edge + insets.top,
        };
    }
    return { x: edge + insets.left, y: edge + insets.top };
}
