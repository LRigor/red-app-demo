import { router } from 'expo-router'; // expo-router 路由管理
import { useCallback, useMemo } from 'react';
import { Keyboard } from 'react-native';
import { useImmer } from 'use-immer'; // 不可变状态管理

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast'; // 轻提示
import { useUser } from '@/shared/hooks/use_user'; // 用户登录态
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { ApiError } from '@/service/api'; // API 统一错误类型
import { hapticLight } from '@/shared/utility/xhaptic'; // 轻触觉反馈
import type { ProfileEmailState } from '@/features/profile/types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 邮箱设置页 — 数据 + 副作用 */
export function useProfileEmail(): ProfileEmailState {
    const toast = useAppleToast();
    const { user, updateEmail, unbindEmail } = useUser();
    const { t } = useLanguage();
    const pt = t.profile;

    const [value, setValue] = useImmer(user?.email ?? '');
    const [error, setError] = useImmer('');
    const [submitting, setSubmitting] = useImmer(false);
    const [unbindDialogOpen, setUnbindDialogOpen] = useImmer(false);
    const [unbindPassword, setUnbindPasswordState] = useImmer('');
    const [showUnbindPassword, setShowUnbindPassword] = useImmer(false);
    const [unbinding, setUnbinding] = useImmer(false);

    const initial = user?.email ?? '';
    const trimmed = value.trim().toLowerCase();

    const hasChanges = useMemo(() => trimmed !== initial.toLowerCase(), [trimmed, initial]);
    const isValid = useMemo(() => EMAIL_REGEX.test(trimmed), [trimmed]);
    const isSubmitDisabled = submitting || !hasChanges || !isValid;
    const hasEmail = !!user?.email;

    const handleChangeText = (text: string) => {
        setValue(text);
        if (error) setError('');
    };

    const handleSubmit = useCallback(async () => {
        Keyboard.dismiss();
        if (!EMAIL_REGEX.test(trimmed)) { setError(pt.emailInvalid); return; }

        setSubmitting(true);
        try {
            await updateEmail(trimmed);
            toast.success(pt.emailSuccess);
            router.back();
        } catch (err) {
            const msg = err instanceof ApiError && err.message ? err.message : pt.emailFailed;
            setError(msg);
        } finally {
            setSubmitting(false);
        }
    }, [pt.emailFailed, pt.emailInvalid, pt.emailSuccess, toast, trimmed, updateEmail]);

    const openUnbindDialog = () => { hapticLight(); setUnbindDialogOpen(true); };

    const closeUnbindDialog = () => {
        setUnbindDialogOpen(false);
        setUnbindPasswordState('');
        setShowUnbindPassword(false);
    };

    const toggleShowUnbindPassword = () => { setShowUnbindPassword(v => !v); };

    const handleUnbind = useCallback(async () => {
        if (!unbindPassword || unbinding) return;
        Keyboard.dismiss();
        setUnbinding(true);
        try {
            await unbindEmail(unbindPassword);
            setUnbindDialogOpen(false);
            setUnbindPasswordState('');
            toast.success(t.auth.unbindEmailSuccess);
            router.back();
        } catch (err) {
            const msg = err instanceof ApiError && err.message ? err.message : pt.emailFailed;
            setError(msg);
            setUnbindDialogOpen(false);
        } finally {
            setUnbinding(false);
        }
    }, [unbindEmail, unbindPassword, unbinding, t.auth, pt.emailFailed, toast]);

    return {
        value, error, submitting, isSubmitDisabled, hasEmail,
        unbindDialogOpen, unbindPassword, showUnbindPassword, unbinding,
        handleChangeText, handleSubmit,
        openUnbindDialog, closeUnbindDialog,
        setUnbindPassword: setUnbindPasswordState,
        toggleShowUnbindPassword, handleUnbind,
    };
}
