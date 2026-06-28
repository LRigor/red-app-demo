import { router } from 'expo-router'; // expo-router 路由管理
import { useCallback, useMemo } from 'react';
import { Keyboard } from 'react-native';
import { useImmer } from 'use-immer'; // 不可变状态管理

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast'; // 轻提示
import { useUser } from '@/shared/hooks/use_user'; // 用户登录态
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { ApiError } from '@/service/api'; // API 统一错误类型
import type { ProfileUsernameState } from '@/features/profile/types';

const USERNAME_REGEX = /^[a-z0-9_]+$/;
const USERNAME_MIN_LEN = 5;
export const USERNAME_MAX_LEN = 32;

/** 设置用户名页 — 数据 + 副作用 */
export function useProfileUsername(): ProfileUsernameState {
    const toast = useAppleToast();
    const { user, setUsername: saveUsername } = useUser();
    const { t } = useLanguage();
    const pt = t.profile;

    const [value, setValue] = useImmer(user?.username ?? '');
    const [error, setError] = useImmer('');
    const [submitting, setSubmitting] = useImmer(false);

    const initial = user?.username ?? '';
    const trimmed = value.trim().toLowerCase();

    const hasChanges = useMemo(() => trimmed !== initial, [trimmed, initial]);

    const isValid = useMemo(() => {
        if (!trimmed) return false;
        if (trimmed.length < USERNAME_MIN_LEN) return false;
        return USERNAME_REGEX.test(trimmed);
    }, [trimmed]);

    const isSubmitDisabled = submitting || !hasChanges || !isValid;

    const handleChangeText = (text: string) => {
        const lower = text.toLowerCase().replace(/[^a-z0-9_]/g, '');
        setValue(lower);
        if (error) setError('');
    };

    const validate = useCallback((): boolean => {
        if (trimmed.length < USERNAME_MIN_LEN) {
            setError(pt.usernameTooShort);
            return false;
        }
        if (!USERNAME_REGEX.test(trimmed)) {
            setError(pt.usernameInvalid);
            return false;
        }
        setError('');
        return true;
    }, [pt.usernameInvalid, pt.usernameTooShort, trimmed]);

    const handleSubmit = useCallback(async () => {
        Keyboard.dismiss();
        if (!validate()) return;

        setSubmitting(true);
        try {
            await saveUsername(trimmed);
            toast.success(pt.usernameSuccess);
            router.back();
        } catch (err) {
            const msg = err instanceof ApiError && err.message ? err.message : pt.usernameFailed;
            setError(msg);
        } finally {
            setSubmitting(false);
        }
    }, [pt.usernameFailed, pt.usernameSuccess, saveUsername, toast, trimmed, validate]);

    return { value, error, submitting, isSubmitDisabled, handleChangeText, handleSubmit };
}
