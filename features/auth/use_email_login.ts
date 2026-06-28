import { router } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { Keyboard } from 'react-native';
import { useImmer } from 'use-immer';

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast';
import { openHome } from '@/shared/consts/navigation';
import { useLanguage } from '@/shared/hooks/use_language';
import { useUser } from '@/shared/hooks/use_user';
import { ApiError } from '@/service/api';
import type { EmailLoginForm, EmailLoginState } from '@/shared/types/auth';
import { hapticLight } from '@/shared/utility/xhaptic';

export function useEmailLogin(): EmailLoginState {
    const { t } = useLanguage();
    const toast = useAppleToast();
    const { loginWithEmail } = useUser();

    const [f, setF] = useImmer<EmailLoginForm>({ account: '', password: '', showPassword: false, submitting: false, error: '' });

    const accountValid = useMemo(() => f.account.trim().length > 0, [f.account]);
    const isDisabled = f.submitting || !accountValid || !f.password;

    const handleBackPress = () => { hapticLight(); router.back(); };

    const handleSubmit = useCallback(async () => {
        Keyboard.dismiss();
        if (isDisabled) return;
        hapticLight();
        setF(d => { d.error = ''; d.submitting = true; });
        try {
            await loginWithEmail(f.account.trim(), f.password);
            toast.success(t.auth.loginSuccess);
            openHome();
        } catch (err) {
            setF(d => { d.error = err instanceof ApiError && err.message ? err.message : t.auth.loginSuccess; });
        } finally {
            setF(d => { d.submitting = false; });
        }
    }, [f.account, f.password, isDisabled, loginWithEmail, t.auth.loginSuccess, toast]);

    return { f, isDisabled, setField: setF, handleSubmit, handleBackPress };
}
