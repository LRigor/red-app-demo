/**
 * TG 风格：读取频道在线人数。
 *
 * 数据由 useWsBootstrap 中央 join/leave handler 写入 ws_store.presenceCounts，
 * 本 hook 只是一个纯 selector，不注册任何 WS handler / timer。
 */
import { usePresenceCounts } from '@/shared/hooks/ws/ws_store';

/**
 * 返回 Record<cfChannel, number>（在线人数）。
 * 中央层已做 2 秒节流，此处无额外开销。
 */
export function useChannelPresence(): Record<string, number> {
  return usePresenceCounts();
}
