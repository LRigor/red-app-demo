import React, { createContext, memo, useCallback, useContext, useMemo } from 'react';
import { useImmer } from 'use-immer';

import { IS_WEB } from '@/shared/consts/platform';
import type { GamePlatform } from '@/shared/types/game';
import type { GameFloatingDispatch, GameFloatingState } from './types';
import { MAX_INSTANCES } from './types';
import {
    enterActiveGameFullscreenFromGesture,
    markPendingGestureFullscreen,
    requestActiveGameFullscreenSync,
} from './game_fullscreen_shell';

import ViewFloatingBall from './view_floating_ball';
import ViewGameFullscreenSession from './view_game_fullscreen_session';

/** Web：在用户点击栈内同步提交状态并 requestFullscreen（I10） */
function commitAndEnterFullscreen(apply: () => void): void {
    if (!IS_WEB || typeof document === 'undefined') {
        apply();
        return;
    }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { flushSync } = require('react-dom') as typeof import('react-dom');
    markPendingGestureFullscreen();
    flushSync(apply);
    // 必须在同一用户手势栈内同步发起（await 会丢 iOS 手势）
    requestActiveGameFullscreenSync();
    void enterActiveGameFullscreenFromGesture();
}

/**
 * 性能核心设计：拆分为 DispatchCtx（操作函数，引用永远稳定）和 StateCtx（状态，仅内部浮动层订阅）。
 * 页面组件（GameHubPage）只订阅 DispatchCtx，state 变化不会触发页面重渲染。
 */
const DispatchCtx = createContext<GameFloatingDispatch | null>(null);
const StateCtx = createContext<GameFloatingState>({ instances: [], activeNs: null });

/** 页面级使用：只获取操作函数，引用稳定不触发重渲染 */
export function useGameFloating(): GameFloatingDispatch {
    const ctx = useContext(DispatchCtx);
    if (!ctx) throw new Error('useGameFloating must be used within GameFloatingProvider');
    return ctx;
}

/** 内部使用：获取浮动层状态（仅浮动层组件应订阅） */
export function useGameFloatingState(): GameFloatingState {
    return useContext(StateCtx);
}

interface ProviderProps {
    children: React.ReactNode;
}

/** 全局浮动游戏层 Provider */
export default function GameFloatingProvider({ children }: ProviderProps) {
    const [state, setState] = useImmer<GameFloatingState>({ instances: [], activeNs: null });

    const openPlatform = useCallback((p: GamePlatform) => {
        commitAndEnterFullscreen(() => {
            setState((draft) => {
                const existing = draft.instances.find((i) => i.platform.ns === p.ns);
                if (existing) {
                    existing.mode = 'fullscreen';
                } else {
                    if (draft.instances.length >= MAX_INSTANCES) {
                        const oldest = draft.instances.reduce((a, b) => (a.createdAt < b.createdAt ? a : b));
                        draft.instances = draft.instances.filter((i) => i.platform.ns !== oldest.platform.ns);
                    }
                    draft.instances.push({ platform: p, mode: 'fullscreen', createdAt: Date.now() });
                }
                draft.activeNs = p.ns;
            });
        });
    }, [setState]);

    const minimize = useCallback((ns: number) => {
        setState((draft) => {
            const inst = draft.instances.find((i) => i.platform.ns === ns);
            if (inst) inst.mode = 'minimized';
            if (draft.activeNs === ns) draft.activeNs = null;
        });
    }, [setState]);

    const maximize = useCallback((ns: number) => {
        commitAndEnterFullscreen(() => {
            setState((draft) => {
                const inst = draft.instances.find((i) => i.platform.ns === ns);
                if (inst) inst.mode = 'fullscreen';
                draft.activeNs = ns;
            });
        });
    }, [setState]);

    const close = useCallback((ns: number) => {
        setState((draft) => {
            draft.instances = draft.instances.filter((i) => i.platform.ns !== ns);
            if (draft.activeNs === ns) draft.activeNs = null;
        });
    }, [setState]);

    // dispatch 引用稳定：useCallback 依赖仅 setState（Immer 保证引用稳定）
    const dispatch = useMemo<GameFloatingDispatch>(
        () => ({ openPlatform, minimize, maximize, close }),
        [openPlatform, minimize, maximize, close],
    );

    return (
        <DispatchCtx.Provider value={dispatch}>
            {children}
            {/* 浮动层独立组件，通过 StateCtx 订阅状态，不影响 children 渲染 */}
            <StateCtx.Provider value={state}>
                <FloatingLayer dispatch={dispatch} />
            </StateCtx.Provider>
        </DispatchCtx.Provider>
    );
}

interface FloatingLayerProps {
    dispatch: GameFloatingDispatch;
}

/**
 * 浮动层：渲染所有 WebView 实例（保活）+ 操作栏 + 悬浮球。
 * 独立 memo 组件，只在 state 变化时重渲染，不影响页面组件树。
 */
const FloatingLayer = memo(function FloatingLayer({ dispatch }: FloatingLayerProps) {
    const state = useGameFloatingState();

    const minimizedInsts = state.instances.filter((i) => i.mode === 'minimized');

    return (
        <>
            {/*
             * 性能关键：所有实例的 WebView 始终保持挂载，最小化时通过样式隐藏。
             * 全屏会话：WebView + 小猫包在同一容器内，Web 对该容器 requestFullscreen（#8）。
             */}
            {state.instances.map((inst) => {
                const isActiveFullscreen =
                    inst.platform.ns === state.activeNs && inst.mode === 'fullscreen';
                return (
                    <ViewGameFullscreenSession
                        key={inst.platform.ns}
                        platform={inst.platform}
                        active={isActiveFullscreen}
                        onMinimize={() => dispatch.minimize(inst.platform.ns)}
                        onClose={() => dispatch.close(inst.platform.ns)}
                    />
                );
            })}

            {/* 悬浮球 */}
            {minimizedInsts.map((inst, idx) => (
                <ViewFloatingBall
                    key={inst.platform.ns}
                    platform={inst.platform}
                    index={idx}
                    onPress={() => dispatch.maximize(inst.platform.ns)}
                    onClose={() => dispatch.close(inst.platform.ns)}
                />
            ))}
        </>
    );
});
