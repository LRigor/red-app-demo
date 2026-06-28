/**
 * wsStore — Zustand store 管理 WebSocket 全局状态
 *
 * 纯状态 + setter，不含 React hooks 副作用。
 * 副作用编排在 `hooks/ws/use_ws_bootstrap.ts`（根级一次）。
 */
import { create } from 'zustand'; // Zustand 创建轻量 store
import { useShallow } from 'zustand/shallow'; // 浅比较 selector，避免 selector 返回新对象触发重渲染

import { MAX_CONTEXT_MESSAGES } from '@/shared/consts/app'; // 调试面板消息缓存上限
import { WS_STATE_CONNECTED, WS_STATE_IDLE } from '@/shared/consts/ws'; // WS 状态字面量

import type { WsStore } from '@/shared/hooks/ws/types';

let msgIdCounter = 0;

export const useWsStore = create<WsStore>((set) => ({
    wsState: WS_STATE_IDLE,
    personalChannel: null,
    reconnect: async () => { },

    channels: [],
    channelsLoading: true,
    channelsError: null,
    channelMessages: [],

    lastMessages: {},
    presenceCounts: {},

    setWsState: (s) => set({ wsState: s }),
    setPersonalChannel: (ch) => set({ personalChannel: ch }),
    setChannels: (list) => set({ channels: list }),
    setChannelsLoading: (v) => set({ channelsLoading: v }),
    setChannelsError: (e) => set({ channelsError: e }),
    pushChannelMessage: (msg) => set((state) => {
        const next = [{ ...msg, id: ++msgIdCounter }, ...state.channelMessages];
        return { channelMessages: next.length > MAX_CONTEXT_MESSAGES ? next.slice(0, MAX_CONTEXT_MESSAGES) : next };
    }),
    setReconnect: (fn) => set({ reconnect: fn }),

    setLastMessage: (cfChannel, msg) => set((state) => {
        const existing = state.lastMessages[cfChannel];
        if (existing && existing.pts === msg.pts && existing.type === msg.type) return state;
        return { lastMessages: { ...state.lastMessages, [cfChannel]: msg } };
    }),
    setPresenceCounts: (counts) => set({ presenceCounts: counts }),
    adjustPresence: (deltas) => set((state) => {
        const next = { ...state.presenceCounts };
        for (const [name, d] of Object.entries(deltas)) {
            next[name] = Math.max((next[name] ?? 0) + d, 0);
        }
        return { presenceCounts: next };
    }),
}));

/** 只读连接态：connected/wsState/personalChannel/reconnect */
export function useWsConnection() {
    return useWsStore(useShallow((s) => ({
        wsState: s.wsState,
        connected: s.wsState === WS_STATE_CONNECTED,
        personalChannel: s.personalChannel,
        reconnect: s.reconnect,
    })));
}

/** 只读频道列表：channels/loading/error（不含调试消息，避免高频 WS 触发重渲染） */
export function useWsChannelList() {
    return useWsStore(useShallow((s) => ({
        channels: s.channels,
        loading: s.channelsLoading,
        error: s.channelsError,
    })));
}

/** TG 风格：读取所有频道最后消息（Record 引用仅在有新消息时变） */
export function useLastMessages() {
    return useWsStore((s) => s.lastMessages);
}

/** TG 风格：读取所有频道在线人数（Record 引用仅在 flush 时变） */
export function usePresenceCounts() {
    return useWsStore((s) => s.presenceCounts);
}

/** 调试面板专用：订阅 channelMessages（高频更新，仅调试 UI 使用） */
export function useWsChannelMessages() {
    return useWsStore((s) => s.channelMessages);
}

/**
 * @deprecated 使用 useWsChannelList()（不含 messages）或 useWsChannelMessages()（仅调试）
 * 此 hook 订阅了 channelMessages，每条 WS 消息都会触发重渲染
 */
export function useWsChannels() {
    return useWsStore(useShallow((s) => ({
        channels: s.channels,
        loading: s.channelsLoading,
        error: s.channelsError,
        messages: s.channelMessages,
    })));
}
