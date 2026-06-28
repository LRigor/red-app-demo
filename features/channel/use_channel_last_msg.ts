/**
 * TG 风格：读取频道列表的最后消息。
 *
 * 数据由 useWsBootstrap 中央 handler 写入 ws_store.lastMessages，
 * 本 hook 只是一个纯 selector，不注册任何 WS handler。
 */
import { useEffect, useRef } from 'react';

import { useLastMessages } from '@/shared/hooks/ws/ws_store';

import type { Channel, ChannelMsgItem } from '@/shared/types/channel';

/**
 * 返回 Map<cfChannel, ChannelMsgItem>：
 * - 初始值来自后端 channel.lastMsg
 * - WS 到达后由 Store 覆盖
 */
export function useChannelLastMsg(channels: Channel[]): Map<string, ChannelMsgItem> {
    const storeLastMessages = useLastMessages();
    const initializedRef = useRef(false);
    const localMapRef = useRef<Map<string, ChannelMsgItem>>(new Map());

    useEffect(() => {
        if (channels.length === 0 || initializedRef.current) return;
        const init = new Map<string, ChannelMsgItem>();
        for (const ch of channels) {
            if (ch.lastMsg && ch.cfChannel) init.set(ch.cfChannel, ch.lastMsg);
        }
        if (init.size > 0) {
            localMapRef.current = init;
            initializedRef.current = true;
        }
    }, [channels]);

    const result = new Map(localMapRef.current);
    for (const ch of channels) {
        if (!ch.cfChannel) continue;
        const storeMsg = storeLastMessages[ch.cfChannel];
        if (storeMsg) result.set(ch.cfChannel, storeMsg);
    }
    return result;
}
