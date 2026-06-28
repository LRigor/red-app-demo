import React from 'react';

import PlatformLoginSkin from '@/features/auth/platform_login'; // 平台登录页
import { usePlatformLogin } from '@/features/auth/use_platform_login'; // 平台登录逻辑

export default function PlatformLoginScreen() {
    const state = usePlatformLogin();
    return <PlatformLoginSkin {...state} />;
}
