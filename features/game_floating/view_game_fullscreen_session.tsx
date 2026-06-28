import React, { memo, useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { IS_WEB } from '@/shared/consts/platform';
import type { GamePlatform } from '@/shared/types/game';
import {
    consumePendingGestureFullscreenOnShell,
    setActiveGameFullscreenShellRef,
} from './game_fullscreen_shell';
import { exitGameFullscreen, SHELL_DOM_ID, useGameFullscreen } from './use_game_fullscreen';
import ViewGameControls from './view_game_controls';
import ViewGameWebView from './view_game_webview';

interface Props {
    platform: GamePlatform;
    /** true = 全屏可见；false = 保活隐藏（最小化），不卸载 WebView */
    active: boolean;
    onMinimize: () => void;
    onClose: () => void;
}

/**
 * 全屏游戏会话：壳层无 rotate；WebView 竖屏铺满；小猫仅猫层旋转；全屏提示跟猫不走挡屏层。
 */
export default memo(function ViewGameFullscreenSession({ platform, active, onMinimize, onClose }: Props) {
    const shellRef = useRef<View>(null);

    const handleUserExitFullscreen = useCallback(() => {
        onMinimize();
    }, [onMinimize]);

    const { immersiveFallback, showFullscreenHint, requestFullscreenFromGesture } = useGameFullscreen(
        active,
        shellRef,
        handleUserExitFullscreen,
    );

    const bindShellRef = useCallback(
        (node: View | null) => {
            shellRef.current = node;
            if (active && node) {
                setActiveGameFullscreenShellRef(shellRef);
                if (IS_WEB) consumePendingGestureFullscreenOnShell();
            } else if (!active) {
                setActiveGameFullscreenShellRef(null);
            }
        },
        [active],
    );

    useEffect(() => {
        if (!IS_WEB || typeof document === 'undefined' || !active) return;
        const el = document.getElementById(SHELL_DOM_ID);
        el?.setAttribute('data-game-shell', '1');
        return () => el?.removeAttribute('data-game-shell');
    }, [active]);

    const handleMinimize = useCallback(() => {
        void exitGameFullscreen();
        onMinimize();
    }, [onMinimize]);

    const handleClose = useCallback(() => {
        void exitGameFullscreen();
        onClose();
    }, [onClose]);

    return (
        <View
            ref={bindShellRef}
            nativeID={active ? SHELL_DOM_ID : undefined}
            {...(IS_WEB && active ? { accessibilityHint: 'game-shell-no-rotate' } : {})}
            style={[
                S.shell,
                active ? S.shellActive : S.shellHidden,
                active && immersiveFallback && IS_WEB ? S.shellImmersive : undefined,
            ]}
            collapsable={false}
            pointerEvents={active ? 'box-none' : 'none'}
        >
            <ViewGameWebView platform={platform} visible={active} />
            {active && (
                <ViewGameControls
                    platform={platform}
                    fullscreenHint={showFullscreenHint}
                    onRequestFullscreen={requestFullscreenFromGesture}
                    onMinimize={handleMinimize}
                    onClose={handleClose}
                />
            )}
        </View>
    );
});

const S = StyleSheet.create({
    shell: { position: 'absolute', backgroundColor: '#000' },
    shellActive: { top: 0, left: 0, right: 0, bottom: 0, zIndex: 997, opacity: 1 },
    shellImmersive: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99999,
    } as object,
    shellHidden: {
        opacity: 0,
        width: 0,
        height: 0,
        overflow: 'hidden',
        top: -9999,
        zIndex: -1,
    },
});
