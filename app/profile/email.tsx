import React from 'react';

import ProfileEmail from '@/features/profile/view_email'; // 邮箱设置页
import { useProfileEmail } from '@/features/profile/use_profile_email'; // 邮箱设置逻辑

/** 参考用户名设置页风格的邮箱修改页 */
export default function EmailScreen() {
    const state = useProfileEmail();
    return <ProfileEmail {...state} />;
}
