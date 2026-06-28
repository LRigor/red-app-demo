/**
 * TG 风格：读取会话列表的最后消息。
 *
 * 数据由 useWsBootstrap 中央 handler 写入 ws_store.lastMessages，
 * 本 hook 只是一个纯 selector，不注册任何 WS handler。
 *
 * 返回 Map<cfChannel, ChannelMsgItem>：
 * - 初始值来自后端 dialog.lastMsg
 * - WS 到达后由 Store 覆盖（更新频率 = Store 更新频率，已在中央层去重）
 *
 * 引用稳定性：使用 useMemo 确保只在数据真正变化时才返回新 Map，
 * 避免触发下游 dialogExtras 等 useMemo 的无效重计算。
 */
import { useEffect, useMemo, useRef } from 'react';

import { useLastMessages } from '@/shared/hooks/ws/ws_store';

import type { ChannelMsgItem } from '@/shared/types/channel';
import type { DialogItem } from '@/shared/types/dialog';

export function useDialogLastMsg(dialogs: DialogItem[]): Map<string, ChannelMsgItem> {
    const storeLastMessages = useLastMessages();
    const initializedRef = useRef(false);
    const localMapRef = useRef<Map<string, ChannelMsgItem>>(new Map());

    // 后端数据首次到达时，填充初始值（Store 尚未收到 WS 时兜底）
    useEffect(() => {
        if (dialogs.length === 0 || initializedRef.current) return;
        const init = new Map<string, ChannelMsgItem>();
        for (const d of dialogs) {
            if (d.lastMsg && d.cfChannel) init.set(d.cfChannel, d.lastMsg);
        }
        if (init.size > 0) {
            localMapRef.current = init;
            initializedRef.current = true;
        }
    }, [dialogs]);

    // 提取稳定的依赖 key：dialogs 的 cfChannel 列表 + store 版本
    const dialogsKey = useMemo(
        () => dialogs.map((d) => d.cfChannel).filter(Boolean).join(','),
        [dialogs],
    );

    // 合并：Store 值优先，兜底 dialog.lastMsg。仅在数据源变化时重建 Map。
    return useMemo(() => {
        const result = new Map(localMapRef.current);
        for (const d of dialogs) {
            if (!d.cfChannel) continue;
            const storeMsg = storeLastMessages[d.cfChannel];
            if (storeMsg) result.set(d.cfChannel, storeMsg);
        }
        return result;
    }, [dialogsKey, storeLastMessages, dialogs]);
}
