import React from 'react';

import ProfileUsername from '@/features/profile/view_username'; // 用户名设置页
import { useProfileUsername } from '@/features/profile/use_profile_username'; // 设置用户名逻辑

/** Telegram 风格用户名设置页 */
export default function UsernameScreen() {
    const state = useProfileUsername();
    return <ProfileUsername {...state} />;
}
