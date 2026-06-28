import { useEffect, useState } from 'react';
import { Dimensions } from 'react-native';

import { IS_WEB } from '@/shared/consts/platform';
import type { GameViewportSize } from './game_orientation';
import { readWebViewportSize } from './read_web_viewport';

/**
 * 游戏层视口尺寸：Web 用 visualViewport + orientationchange；Native 用 Dimensions。
 */
export function useGameViewportSize(): GameViewportSize {
    const [size, setSize] = useState(readWebViewportSize);

    useEffect(() => {
        const apply = () => setSize(readWebViewportSize());
        const sub = Dimensions.addEventListener('change', ({ window }) => {
            setSize({ width: window.width, height: window.height });
        });
        if (!IS_WEB || typeof window === 'undefined') {
            return () => sub?.remove();
        }
        apply();
        const vv = window.visualViewport;
        document.addEventListener('fullscreenchange', apply);
        document.addEventListener('webkitfullscreenchange', apply);
        window.addEventListener('resize', apply);
        window.addEventListener('orientationchange', apply);
        vv?.addEventListener('resize', apply);
        vv?.addEventListener('scroll', apply);
        const orient = screen.orientation;
        orient?.addEventListener('change', apply);
        return () => {
            sub?.remove();
            document.removeEventListener('fullscreenchange', apply);
            document.removeEventListener('webkitfullscreenchange', apply);
            window.removeEventListener('resize', apply);
            window.removeEventListener('orientationchange', apply);
            vv?.removeEventListener('resize', apply);
            vv?.removeEventListener('scroll', apply);
            orient?.removeEventListener('change', apply);
        };
    }, []);

    return size;
}
