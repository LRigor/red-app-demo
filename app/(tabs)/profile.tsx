import React from 'react';

import ProfilePage from '@/features/profile/view_page'; // 个人中心页
import { useProfilePage } from '@/features/profile/use_profile_page'; // 个人中心逻辑

export default function ProfileScreen() {
    const state = useProfilePage();
    return <ProfilePage {...state} />;
}
