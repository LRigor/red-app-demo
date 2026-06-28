import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // Material 图标库
import { Stack } from 'expo-router'; // expo-router 路由管理（Stack.Screen 配置）
import { Avatar } from 'heroui-native'; // HeroUI Native 组件
import React from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';

import { IS_IOS } from '@/shared/consts/platform';
import { ProfileStackBackButton } from '@/features/profile/profile_stack_back_button';
import ProfileFormField from '@/features/profile/view_form_field'; // 表单字段组件
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { useTheme } from '@/shared/hooks/use_theme'; // 主题
import type { ProfileEditState } from '@/features/profile/types';

export default function ProfileEditSkinDefault({
    user, name, bio, nameError, submitError,
    submitting, isSubmitDisabled,
    handleNameChange, handleBioChange, handleSubmit,
}: ProfileEditState) {
    const { colors } = useTheme();
    const { t } = useLanguage();

    return (
        <>
            <Stack.Screen
                options={{
                    headerShown: true,
                    title: t.profile.viewTitle,
                    headerShadowVisible: false,
                    headerStyle: { backgroundColor: colors.background },
                    headerTintColor: colors.text,
                    headerTitleStyle: { color: colors.primary, fontWeight: '600' },
                    headerTitleAlign: 'center',
                    headerLeft: () => <ProfileStackBackButton />,
                    headerRight: () => (
                        <Pressable onPress={handleSubmit} disabled={isSubmitDisabled} hitSlop={8} className="min-w-16 h-[34px] rounded-full items-center justify-center px-[14px] mr-2" style={{ backgroundColor: isSubmitDisabled ? colors.border : colors.primary }}>
                            <Text className="text-[15px] leading-5 font-semibold" style={{ color: isSubmitDisabled ? colors.textSecondary : '#FFFFFF' }}>{t.profile.editSave}</Text>
                        </Pressable>
                    ),
                }}
            />
            <View className="flex-1" style={{ backgroundColor: colors.background }}>
                <KeyboardAvoidingView className="flex-1" behavior={IS_IOS ? 'padding' : 'height'} keyboardVerticalOffset={IS_IOS ? 12 : 0}>
                    <View className="flex-1">
                        <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="px-5 pt-6 pb-[52px] gap-6">
                            <View className="items-center">
                                <View className="items-center">
                                    <View className="rounded-full relative">
                                        {user?.avatar ? (
                                            <Avatar alt="avatar" className="w-[100px] h-[100px] bg-transparent">
                                                <Avatar.Image source={{ uri: user.avatar }} />
                                            </Avatar>
                                        ) : (
                                            <View className="w-[100px] h-[100px] rounded-full items-center justify-center" style={{ backgroundColor: colors.card }}>
                                                <MaterialCommunityIcons name="account" size={52} color={colors.icon} />
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </View>

                            <View className="gap-[18px]">
                                <ProfileFormField
                                    label={t.profile.nicknameLabel}
                                    placeholder={t.profile.editNamePlaceholder}
                                    value={name}
                                    onChangeText={handleNameChange}
                                    autoCapitalize="words"
                                    autoCorrect={false}
                                    returnKeyType="next"
                                    maxLength={33}
                                    errorText={nameError}
                                />
                                <ProfileFormField
                                    label={t.profile.editBioLabel}
                                    placeholder={t.profile.editBioPlaceholder}
                                    value={bio}
                                    onChangeText={handleBioChange}
                                    multiline
                                    maxLength={100}
                                    helperText={t.profile.editBioHelper}
                                />
                            </View>

                            {submitError ? <Text className="text-[#E5484D] text-center -mt-2 text-xs leading-4">{submitError}</Text> : null}
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </>
    );
}
