import { router } from 'expo-router'; // expo-router 路由管理
import { useCallback, useMemo } from 'react';
import { Keyboard } from 'react-native';
import { useImmer } from 'use-immer'; // 不可变状态管理

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast'; // 轻提示
import { useUser } from '@/shared/hooks/use_user'; // 用户登录态
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { ApiError } from '@/service/api'; // API 统一错误类型
import type { ProfilePasswordState } from '@/features/profile/types';

const PASSWORD_MIN_LEN = 6;

/** 设置密码页 — 数据 + 副作用 */
export function useProfilePassword(): ProfilePasswordState {
    const toast = useAppleToast();
    const { setPassword: savePassword } = useUser();
    const { t } = useLanguage();
    const pt = t.profile;

    const [password, setPassword] = useImmer('');
    const [confirm, setConfirm] = useImmer('');
    const [error, setError] = useImmer('');
    const [submitting, setSubmitting] = useImmer(false);
    const [showPassword, setShowPassword] = useImmer(false);
    const [showConfirm, setShowConfirm] = useImmer(false);

    const isValid = useMemo(() => password.length >= PASSWORD_MIN_LEN && password === confirm, [password, confirm]);
    const isSubmitDisabled = submitting || !isValid;

    const validate = useCallback((): boolean => {
        if (password.length < PASSWORD_MIN_LEN) {
            setError(t.auth.passwordTooShort);
            return false;
        }
        if (password !== confirm) {
            setError(t.auth.passwordMismatch);
            return false;
        }
        setError('');
        return true;
    }, [confirm, password, t.auth.passwordMismatch, t.auth.passwordTooShort]);

    const handlePasswordChange = (text: string) => {
        setPassword(text);
        if (error) setError('');
    };

    const handleConfirmChange = (text: string) => {
        setConfirm(text);
        if (error) setError('');
    };

    const toggleShowPassword = () => { setShowPassword(v => !v); };
    const toggleShowConfirm = () => { setShowConfirm(v => !v); };

    const handleSubmit = useCallback(async () => {
        Keyboard.dismiss();
        if (!validate()) return;

        setSubmitting(true);
        try {
            await savePassword(password);
            toast.success(pt.passwordSuccess);
            router.back();
        } catch (err) {
            const msg = err instanceof ApiError && err.message ? err.message : pt.passwordFailed;
            setError(msg);
        } finally {
            setSubmitting(false);
        }
    }, [password, pt.passwordFailed, pt.passwordSuccess, savePassword, toast, validate]);

    return {
        password, confirm, error, submitting,
        showPassword, showConfirm, isSubmitDisabled,
        handlePasswordChange, handleConfirmChange,
        toggleShowPassword, toggleShowConfirm, handleSubmit,
    };
}
