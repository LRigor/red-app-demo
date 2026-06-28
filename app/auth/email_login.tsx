import React from 'react';

import EmailLoginSkin from '@/features/auth/email_login'; // 邮箱登录页
import { useEmailLogin } from '@/features/auth/use_email_login'; // 邮箱登录逻辑

export default function EmailLoginScreen() {
    const state = useEmailLogin();
    return <EmailLoginSkin {...state} />;
}
