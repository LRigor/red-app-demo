import React from 'react';

import LoginSkin from '@/features/auth/login'; // 登录页
import { useLogin } from '@/features/auth/use_login'; // 登录页业务逻辑

export default function LoginScreen() {
    const state = useLogin();
    return <LoginSkin {...state} />;
}
