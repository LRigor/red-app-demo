/**
 * Centrifugo / `wsStore` 的 `WsState` 字面量（与 `types/channel.WsState` 保持一致，勿手写魔法字符串）。
 */

export const WS_STATE_IDLE = 'idle' as const;
export const WS_STATE_CONNECTING = 'connecting' as const;
export const WS_STATE_CONNECTED = 'connected' as const;
export const WS_STATE_DISCONNECTED = 'disconnected' as const;
