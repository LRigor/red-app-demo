import { router } from 'expo-router';
import { useCallback } from 'react';
import { Keyboard } from 'react-native';
import { useImmer } from 'use-immer';

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast';
import { useLanguage } from '@/shared/hooks/use_language';
import { useUser } from '@/shared/hooks/use_user';
import { ApiError } from '@/service/api';
import type { BindEmailForm, BindEmailState } from '@/shared/types/auth';
import { hapticLight } from '@/shared/utility/xhaptic';

/** Headless Hook：管理绑定/修改邮箱的全部状态与逻辑，不含任何 UI */
export function useBindEmail(): BindEmailState {
    const { t } = useLanguage();
    const toast = useAppleToast();
    const { user, bindEmail, unbindEmail } = useUser();

    const isChange = !!user?.email;
    const pageTitle = isChange ? t.auth.changeEmail : t.auth.bindEmail;

    const [f, setF] = useImmer<BindEmailForm>({
        email: isChange ? user.email ?? '' : '',
        password: '', confirmPassword: '',
        submitting: false, error: '',
        showPassword: false, showConfirmPassword: false,
        unbindDialogOpen: false, unbindPassword: '', showUnbindPassword: false, unbinding: false,
    });

    const isDisabled = f.submitting || !f.email.trim() || !f.password || !f.confirmPassword;

    const handleBackPress = () => { hapticLight(); router.back(); };

    const handleSubmit = useCallback(async () => {
        Keyboard.dismiss();
        if (isDisabled) return;
        hapticLight();

        if (f.password.length < 6) { setF(d => { d.error = t.auth.passwordTooShort; }); return; }
        if (f.password !== f.confirmPassword) { setF(d => { d.error = t.auth.passwordMismatch; }); return; }

        setF(d => { d.error = ''; d.submitting = true; });
        try {
            await bindEmail(f.email.trim(), f.password);
            toast.success(t.auth.bindSuccess);
            router.back();
        } catch (err) {
            setF(d => { d.error = err instanceof ApiError && err.message ? err.message : t.auth.bindSuccess; });
        } finally {
            setF(d => { d.submitting = false; });
        }
    }, [bindEmail, f.confirmPassword, f.email, f.password, isDisabled, t.auth, toast]);

    const handleUnbind = useCallback(async () => {
        if (!f.unbindPassword || f.unbinding) return;
        Keyboard.dismiss();
        setF(d => { d.unbinding = true; });
        try {
            await unbindEmail(f.unbindPassword);
            setF(d => { d.unbindDialogOpen = false; d.unbindPassword = ''; });
            toast.success(t.auth.unbindEmailSuccess);
            router.back();
        } catch (err) {
            setF(d => { d.error = err instanceof ApiError && err.message ? err.message : t.auth.bindFailed; d.unbindDialogOpen = false; });
        } finally {
            setF(d => { d.unbinding = false; });
        }
    }, [f.unbindPassword, f.unbinding, unbindEmail, t.auth, toast]);

    return { isChange, pageTitle, f, isDisabled, setField: setF, handleSubmit, handleUnbind, handleBackPress };
}
