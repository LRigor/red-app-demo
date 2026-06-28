import { Stack } from 'expo-router'; // expo-router 路由管理
import React from 'react';

import ProfileView from '@/features/profile/view_profile'; // 个人资料查看页
import { useProfileView } from '@/features/profile/use_profile_view'; // 个人资料查看逻辑

/** Telegram 风格个人资料页 — 点击头像后进入 */
export default function ProfileViewScreen() {
    const state = useProfileView();
    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <ProfileView {...state} />
        </>
    );
}
