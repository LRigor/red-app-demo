import React from 'react';

import BindEmailSkin from '@/features/auth/bind_email'; // 绑定邮箱页
import { useBindEmail } from '@/features/auth/use_bind_email'; // 绑定邮箱逻辑

export default function BindEmailScreen() {
    const state = useBindEmail();
    return <BindEmailSkin {...state} />;
}
