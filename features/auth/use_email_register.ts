import { router } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { Keyboard } from 'react-native';
import { useImmer } from 'use-immer';

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast';
import { openHome } from '@/shared/consts/navigation';
import { useLanguage } from '@/shared/hooks/use_language';
import { useUser } from '@/shared/hooks/use_user';
import { ApiError } from '@/service/api';
import type { EmailRegisterForm, EmailRegisterState } from '@/shared/types/auth';
import { hapticLight } from '@/shared/utility/xhaptic';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useEmailRegister(): EmailRegisterState {
    const { t } = useLanguage();
    const toast = useAppleToast();
    const { registerEmail } = useUser();

    const [f, setF] = useImmer<EmailRegisterForm>({
        email: '', password: '', confirmPassword: '',
        showPassword: false, showConfirm: false,
        submitting: false, error: '',
        touched: { email: false, password: false, confirm: false },
    });

    const emailValid = useMemo(() => EMAIL_REGEX.test(f.email.trim()), [f.email]);
    const passwordValid = useMemo(() => f.password.length >= 6, [f.password]);
    const confirmValid = useMemo(() => f.confirmPassword === f.password && f.confirmPassword.length > 0, [f.confirmPassword, f.password]);
    const isDisabled = f.submitting || !emailValid || !passwordValid || !confirmValid;

    const handleBackPress = () => { hapticLight(); router.back(); };

    const handleSubmit = useCallback(async () => {
        Keyboard.dismiss();
        setF(d => { d.touched = { email: true, password: true, confirm: true }; });
        if (isDisabled) return;
        hapticLight();

        setF(d => { d.error = ''; d.submitting = true; });
        try {
            await registerEmail(f.email.trim(), f.password);
            toast.success(t.auth.registerSuccess);
            openHome();
        } catch (err) {
            setF(d => { d.error = err instanceof ApiError && err.message ? err.message : t.auth.registerSuccess; });
        } finally {
            setF(d => { d.submitting = false; });
        }
    }, [f.email, f.password, isDisabled, registerEmail, t.auth, toast]);

    return { f, isDisabled, emailValid, passwordValid, confirmValid, setField: setF, handleSubmit, handleBackPress };
}
