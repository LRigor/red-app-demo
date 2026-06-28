import { router } from 'expo-router'; // expo-router 路由管理
import { useCallback, useEffect, useMemo } from 'react';
import { Keyboard } from 'react-native';
import { useImmer } from 'use-immer'; // 不可变状态管理

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast'; // 轻提示
import { useUser } from '@/shared/hooks/use_user'; // 用户登录态
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { ApiError } from '@/service/api'; // API 统一错误类型
import type { ProfileEditState } from '@/features/profile/types';

/** 编辑资料页 — 数据 + 副作用 */
export function useProfileEdit(): ProfileEditState {
    const toast = useAppleToast();
    const { t } = useLanguage();
    const { user, updateProfile } = useUser();

    const [name, setName] = useImmer(user?.nickname ?? '');
    const [bio, setBio] = useImmer(user?.bio ?? '');
    const [nameError, setNameError] = useImmer('');
    const [submitError, setSubmitError] = useImmer('');
    const [submitting, setSubmitting] = useImmer(false);

    useEffect(() => {
        setName(user?.nickname ?? '');
        setBio(user?.bio ?? '');
    }, [user?.bio, user?.nickname]);

    const initialName = user?.nickname?.trim() ?? '';
    const initialAbout = user?.bio?.trim() ?? '';
    const hasFormChanges = useMemo(
        () => name.trim() !== initialName || bio.trim() !== initialAbout,
        [bio, initialAbout, initialName, name],
    );
    const isSubmitDisabled = useMemo(
        () => submitting || !name.trim() || !hasFormChanges,
        [hasFormChanges, name, submitting],
    );

    const validate = useCallback(() => {
        if (!name.trim()) {
            setNameError(t.profile.editNameRequired);
            return false;
        }
        setNameError('');
        return true;
    }, [name, t]);

    const handleNameChange = (value: string) => {
        setName(value);
        if (nameError && value.trim()) setNameError('');
    };

    const handleSubmit = useCallback(async () => {
        Keyboard.dismiss();
        if (!validate()) return;
        setSubmitError('');
        setSubmitting(true);
        try {
            await updateProfile({ nickname: name.trim(), bio });
            toast.success(t.profile.editSaveSuccess);
            router.back();
        } catch (error) {
            setSubmitError(error instanceof ApiError && error.message ? error.message : t.profile.editSaveFailed);
        } finally {
            setSubmitting(false);
        }
    }, [bio, name, t, toast, updateProfile, validate]);

    return {
        user: user ?? null, name, bio,
        nameError, submitError, submitting, isSubmitDisabled,
        handleNameChange, handleBioChange: setBio, handleSubmit,
    };
}
