import React from 'react';

import ProfilePassword from '@/features/profile/view_password'; // 设置密码页
import { useProfilePassword } from '@/features/profile/use_profile_password'; // 设置密码逻辑

/** 设置密码页 — 有用户名但未设置密码时使用 */
export default function SetPasswordScreen() {
    const state = useProfilePassword();
    return <ProfilePassword {...state} />;
}
