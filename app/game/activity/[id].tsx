import React from 'react';

import ActivityDetailSkin from '@/features/game/activity_detail'; // 活动详情页
import { useActivityDetail } from '@/features/game/use_activity_detail'; // 活动详情页逻辑

export default function ActivityDetailScreen() {
    const state = useActivityDetail();
    return <ActivityDetailSkin {...state} />;
}
