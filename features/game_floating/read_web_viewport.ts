import { Dimensions } from 'react-native';

import { IS_WEB } from '@/shared/consts/platform';

export type GameViewportSize = { width: number; height: number };

/**
 * Web 可读视口尺寸：优先 visualViewport（iOS Safari 地址栏显隐），再 innerWidth/Height，最后 Dimensions。
 */
export function readWebViewportSize(): GameViewportSize {
    if (IS_WEB && typeof window !== 'undefined') {
        const vv = window.visualViewport;
        if (vv && vv.width > 0 && vv.height > 0) {
            return { width: Math.round(vv.width), height: Math.round(vv.height) };
        }
        if (window.innerWidth > 0 && window.innerHeight > 0) {
            return { width: window.innerWidth, height: window.innerHeight };
        }
    }
    const w = Dimensions.get('window');
    return { width: w.width, height: w.height };
}
