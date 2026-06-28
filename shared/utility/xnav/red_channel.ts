import type { GameChannel } from '@/shared/types/game';

/** 解析红包频道 ID（type=1 优先，否则取首个启用频道） */
export function resolveRedChannelId(channels?: GameChannel[]): number | undefined {
    if (!channels?.length) return undefined;
    const ch = channels.find((c) => c.type === 1) ?? channels[0];
    return ch?.id;
}
