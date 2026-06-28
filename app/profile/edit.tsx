import React from 'react';

import ProfileEdit from '@/features/profile/view_edit'; // 编辑资料页
import { useProfileEdit } from '@/features/profile/use_profile_edit'; // 编辑资料逻辑

export default function EditProfileScreen() {
    const state = useProfileEdit();
    return <ProfileEdit {...state} />;
}
