import React from 'react';

import ActivityOrdersSkin from '@/features/game/activity_orders'; // 活动订单页
import { useActivityOrders } from '@/features/game/use_activity_orders'; // 活动订单页逻辑

export default function ActivityOrdersScreen() {
    const state = useActivityOrders();
    return <ActivityOrdersSkin {...state} />;
}
