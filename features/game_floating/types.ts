import type { GamePlatform } from '@/shared/types/game';

/** 最大同时保活 WebView 实例数（超出时自动关闭最早的） */
export const MAX_INSTANCES = 3;

/** 单个浮动游戏实例（一个平台 = 一个保活的 WebView） */
export interface FloatingInstance {
    platform: GamePlatform;
    mode: 'fullscreen' | 'minimized';
    /** 实例创建时间戳，用于 LRU 淘汰 */
    createdAt: number;
}

/** 全局浮动游戏状态 */
export interface GameFloatingState {
    instances: FloatingInstance[];
    /** 当前全屏显示的平台 ns，null 表示无全屏 */
    activeNs: number | null;
}

/** 操作函数接口（引用稳定，不随 state 变化） */
export interface GameFloatingDispatch {
    openPlatform: (p: GamePlatform) => void;
    minimize: (ns: number) => void;
    maximize: (ns: number) => void;
    close: (ns: number) => void;
}
