import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // Material 图标库
import { Stack } from 'expo-router'; // expo-router 路由管理（Stack.Screen 配置）
import React from 'react';
import { KeyboardAvoidingView, Pressable, Text, TextInput, View } from 'react-native';

import { IS_IOS } from '@/shared/consts/platform';
import { ProfileStackBackButton } from '@/features/profile/profile_stack_back_button';
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { useTheme } from '@/shared/hooks/use_theme'; // 主题
import type { ProfilePasswordState } from '@/features/profile/types';

export default function ProfilePasswordSkinDefault({
    password, confirm, error,
    showPassword, showConfirm, isSubmitDisabled,
    handlePasswordChange, handleConfirmChange,
    toggleShowPassword, toggleShowConfirm, handleSubmit,
}: ProfilePasswordState) {
    const { colors } = useTheme();
    const { t } = useLanguage();
    const pt = t.profile;

    return (
        <>
            <Stack.Screen
                options={{
                    headerShown: true,
                    title: pt.passwordPageTitle,
                    headerShadowVisible: false,
                    headerStyle: { backgroundColor: colors.background },
                    headerTintColor: colors.text,
                    headerTitleStyle: { color: colors.primary, fontWeight: '600' },
                    headerTitleAlign: 'center',
                    headerLeft: () => <ProfileStackBackButton />,
                    headerRight: () => (
                        <Pressable onPress={handleSubmit} disabled={isSubmitDisabled} hitSlop={8} className="mr-2 w-9 h-9 items-center justify-center">
                            <MaterialCommunityIcons name="check" size={24} color={isSubmitDisabled ? colors.textSecondary : colors.primary} />
                        </Pressable>
                    ),
                }}
            />
            <View className="flex-1 bg-background">
                <KeyboardAvoidingView className="flex-1" behavior={IS_IOS ? 'padding' : 'height'} keyboardVerticalOffset={IS_IOS ? 12 : 0}>
                    <View className="px-4 pt-6">
                        {/* 密码输入 */}
                        <View className="bg-card rounded-xl overflow-hidden">
                            <Text className="text-xs text-primary font-medium px-4 pt-3 pb-1">{pt.passwordLabel}</Text>
                            <View className="flex-row items-center px-4 pb-3">
                                <TextInput
                                    value={password}
                                    onChangeText={handlePasswordChange}
                                    placeholder={pt.passwordPlaceholder}
                                    placeholderTextColor={colors.textSecondary}
                                    secureTextEntry={!showPassword}
                                    autoFocus
                                    returnKeyType="next"
                                    className="flex-1 text-base text-foreground"
                                    style={{ outlineStyle: 'none' } as any}
                                />
                                <Pressable onPress={toggleShowPassword} hitSlop={8}>
                                    <MaterialCommunityIcons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textSecondary} />
                                </Pressable>
                            </View>
                        </View>

                        {/* 确认密码输入 */}
                        <View className="bg-card rounded-xl overflow-hidden mt-3">
                            <Text className="text-xs text-primary font-medium px-4 pt-3 pb-1">{t.auth.confirmPassword}</Text>
                            <View className="flex-row items-center px-4 pb-3">
                                <TextInput
                                    value={confirm}
                                    onChangeText={handleConfirmChange}
                                    placeholder={pt.passwordConfirmPlaceholder}
                                    placeholderTextColor={colors.textSecondary}
                                    secureTextEntry={!showConfirm}
                                    returnKeyType="done"
                                    onSubmitEditing={handleSubmit}
                                    className="flex-1 text-base text-foreground"
                                    style={{ outlineStyle: 'none' } as any}
                                />
                                <Pressable onPress={toggleShowConfirm} hitSlop={8}>
                                    <MaterialCommunityIcons name={showConfirm ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textSecondary} />
                                </Pressable>
                            </View>
                        </View>

                        {/* 错误提示 */}
                        {error ? (
                            <Text className="text-xs mt-2 px-1" style={{ color: '#E5484D' }}>{error}</Text>
                        ) : null}

                        {/* 说明文案 */}
                        <Text className="text-sm leading-5 text-muted mt-4 px-1">{pt.passwordDesc}</Text>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </>
    );
}
