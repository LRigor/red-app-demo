import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // Material 图标库
import { Stack } from 'expo-router'; // expo-router 路由管理（Stack.Screen 配置）
import React from 'react';
import { KeyboardAvoidingView, Pressable, Text, TextInput, View } from 'react-native';

import { IS_IOS } from '@/shared/consts/platform';
import { ProfileStackBackButton } from '@/features/profile/profile_stack_back_button';
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { useTheme } from '@/shared/hooks/use_theme'; // 主题
import { USERNAME_MAX_LEN } from '@/features/profile/use_profile_username'; // 用户名最大长度
import type { ProfileUsernameState } from '@/features/profile/types';

export default function ProfileUsernameSkinDefault({
    value, error, isSubmitDisabled,
    handleChangeText, handleSubmit,
}: ProfileUsernameState) {
    const { colors } = useTheme();
    const { t } = useLanguage();
    const pt = t.profile;

    return (
        <>
            <Stack.Screen
                options={{
                    headerShown: true,
                    title: pt.usernamePageTitle,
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
                        {/* 输入区域 */}
                        <View className="bg-card rounded-xl overflow-hidden">
                            <Text className="text-xs text-primary font-medium px-4 pt-3 pb-1">{pt.usernameInputLabel}</Text>
                            <TextInput
                                value={value}
                                onChangeText={handleChangeText}
                                placeholder={pt.usernamePlaceholder}
                                placeholderTextColor={colors.textSecondary}
                                autoCapitalize="none"
                                autoCorrect={false}
                                autoFocus
                                maxLength={USERNAME_MAX_LEN}
                                returnKeyType="done"
                                onSubmitEditing={handleSubmit}
                                className="px-4 pb-3 text-base text-foreground"
                                style={{ outlineStyle: 'none' } as any}
                            />
                        </View>

                        {/* 错误提示 */}
                        {error ? (
                            <Text className="text-xs mt-2 px-1" style={{ color: '#E5484D' }}>{error}</Text>
                        ) : null}

                        {/* 说明文案 */}
                        <Text className="text-sm leading-5 text-muted mt-4 px-1">{pt.usernameDesc}</Text>
                        <Text className="text-sm leading-5 text-muted mt-3 px-1">{pt.usernameRule}</Text>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </>
    );
}
