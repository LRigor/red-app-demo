import React, { memo } from 'react';

import type { ThemeColors } from '@/shared/styles/colors';
import type { Channel } from '@/shared/types/channel';
import { type ChannelMessage, WsMsgType, getRedPacketData } from '@/shared/types/ws_message';

import { RedPacketCard } from '@/features/red/packet';

interface Props {
    msg: ChannelMessage;
    colors: ThemeColors;
    channel: Channel;
}

function channelMessageItemPropsEqual(prev: Props, next: Props): boolean {
    return (
        prev.msg === next.msg &&
        prev.colors === next.colors &&
        prev.channel.id === next.channel.id &&
        prev.channel.type === next.channel.type &&
        prev.channel.ns === next.channel.ns &&
        prev.channel.config === next.channel.config
    );
}

function ChannelMessageItemImpl({ msg, colors, channel }: Props) {
    if (msg.type !== WsMsgType.NewRedPacket) return null;

    const rpData = getRedPacketData(msg);
    if (!rpData) return null;

    const side = (msg.raw as any)?.side === 'right' ? 'right' : 'left';
    return (
        <RedPacketCard
            data={rpData}
            ts={msg.ts}
            colors={colors}
            reactions={msg.reactions}
            channelId={channel.id}
            pts={msg.id}
            side={side}
            channelNs={channel.ns}
            channelConfig={channel.config}
        />
    );
}

export default memo(ChannelMessageItemImpl, channelMessageItemPropsEqual);
