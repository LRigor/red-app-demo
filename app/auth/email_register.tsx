import React from 'react';

import EmailRegisterSkin from '@/features/auth/email_register'; // 邮箱注册页
import { useEmailRegister } from '@/features/auth/use_email_register'; // 邮箱注册逻辑

export default function EmailRegisterScreen() {
    const state = useEmailRegister();
    return <EmailRegisterSkin {...state} />;
}
