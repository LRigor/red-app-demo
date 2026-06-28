/**
 * 路由守卫：根据登录态做跳转 / 自动游客登录。
 *
 * 行为约定（与产品现状保持一致）：
 *  - 公开页（首页/Tab）必须永远有内容可看 ——
 *    在公开页发现 `isLoggedOut=true` 时，自动调 `loginAsGuest()` 重新发一个游客 token。
 *    本 App 中"退出登录"的真实语义是"清除当前账号 → 切换到新游客"，
 *    而非"完全退出"，原因是首页所有内容都依赖 token。
 *  - 受保护页发现 `isLoggedOut=true` → 跳 `/auth/login`
 *  - 重新登录成功（`isLoggedOut: true → false`）→ 跳 `/(tabs)`
 *
 * 注意：本 hook 不直接发请求，登录创建统一委托给 `useUser().loginAsGuest`，
 * `useUser` 内部对模块级 `_bootstrapping` / `_bootstrapped` 做并发控制。
 *
 * 安全兜底：自动游客登录连续失败 `MAX_AUTO_LOGIN_ATTEMPTS` 次后停止，
 * 直到 isLoggedOut 由 true → false（成功登录后再登出）才重置计数。
 */
import { useEffect, useRef } from 'react';
import { router, usePathname } from 'expo-router';

import { useUser } from '@/shared/hooks/use_user';

const PUBLIC_EXACT = ['/', '/(tabs)'];
const PUBLIC_PREFIX: string[] = [];

/** 自动游客登录失败上限（避免后端故障时 client 反复打接口） */
const MAX_AUTO_LOGIN_ATTEMPTS = 5;

function isPublicPath(pathname: string | null | undefined): boolean {
    const p = pathname ?? '';
    return PUBLIC_EXACT.includes(p) || PUBLIC_PREFIX.some((prefix) => p.startsWith(prefix));
}

export function useAuthGuard() {
    const { isLoggedOut, loading, loginAsGuest } = useUser();
    const pathname = usePathname();
    const prevLoggedOut = useRef<boolean | null>(null);
    // 防并发：loginAsGuest 进行中阻止重复触发
    const autoLoginRef = useRef(false);
    // 失败计数：超过上限后不再尝试，直到下一轮 isLoggedOut 状态变化
    const failedAttemptsRef = useRef(0);

    useEffect(() => {
        if (loading) return;
        const prev = prevLoggedOut.current;
        prevLoggedOut.current = isLoggedOut;

        // 登录成功后复位并发标志和失败计数，下一轮登出能再次自动重登
        if (!isLoggedOut) {
            autoLoginRef.current = false;
            failedAttemptsRef.current = 0;
        }

        if (isPublicPath(pathname)) {
            const canRetry = !autoLoginRef.current && failedAttemptsRef.current < MAX_AUTO_LOGIN_ATTEMPTS;
            if (isLoggedOut && canRetry) {
                autoLoginRef.current = true;
                loginAsGuest().catch((err) => {
                    failedAttemptsRef.current += 1;
                    autoLoginRef.current = false;
                    if (failedAttemptsRef.current >= MAX_AUTO_LOGIN_ATTEMPTS) {
                        console.warn(`[useAuthGuard] 自动游客登录连续失败 ${MAX_AUTO_LOGIN_ATTEMPTS} 次，已停止重试：`, err);
                    }
                });
            }
            return;
        }

        // 受保护页：登出 → 跳登录页；重新登录 → 跳主页
        if (isLoggedOut && prev !== true) {
            router.replace('/auth/login' as any);
            return;
        }
        if (!isLoggedOut && prev === true) {
            router.replace('/(tabs)' as any);
        }
    }, [loading, isLoggedOut, pathname, loginAsGuest]);
}
