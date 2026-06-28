import React from 'react';

import RedLogs from '@/features/red/red_logs';
import { useRedLogs } from '@/features/red/use_red_logs';

/** 礼包记录统一入口：/channel/red_logs?ns= */
export default function ChannelRedLogsScreen() {
    const state = useRedLogs();
    return <RedLogs {...state} />;
}
