import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // Material 图标库
import { Stack } from 'expo-router'; // expo-router 路由管理（Stack.Screen 配置）
import { Dialog, Button as HButton } from 'heroui-native'; // HeroUI Native 组件
import React from 'react';
import { KeyboardAvoidingView, Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { IS_IOS } from '@/shared/consts/platform';
import { ProfileStackBackButton } from '@/features/profile/profile_stack_back_button';
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { useTheme } from '@/shared/hooks/use_theme'; // 主题
import type { ProfileEmailState } from '@/features/profile/types';

export default function ProfileEmailSkinDefault({
    value, error, isSubmitDisabled, hasEmail,
    unbindDialogOpen, unbindPassword, showUnbindPassword, unbinding,
    handleChangeText, handleSubmit,
    openUnbindDialog, closeUnbindDialog,
    setUnbindPassword, toggleShowUnbindPassword, handleUnbind,
}: ProfileEmailState) {
    const { colors } = useTheme();
    const { t } = useLanguage();
    const pt = t.profile;

    return (
        <>
            <Stack.Screen
                options={{
                    headerShown: true,
                    title: pt.emailPageTitle,
                    headerShadowVisible: false,
                    headerStyle: { backgroundColor: colors.background },
                    headerTintColor: colors.text,
                    headerTitleStyle: { color: colors.primary, fontWeight: '600' },
                    headerTitleAlign: 'center',
                    gestureEnabled: !unbindDialogOpen,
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
                            <Text className="text-xs text-primary font-medium px-4 pt-3 pb-1">{pt.emailInputLabel}</Text>
                            <TextInput
                                value={value}
                                onChangeText={handleChangeText}
                                placeholder={pt.emailPlaceholder}
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                autoFocus
                                returnKeyType="done"
                                onSubmitEditing={handleSubmit}
                                className="px-4 pb-3 text-base text-foreground"
                                style={{ outlineStyle: 'none' } as any}
                            />
                        </View>

                        {/* 错误提示 */}
                        {error ? <Text className="text-xs mt-2 px-1" style={{ color: '#E5484D' }}>{error}</Text> : null}

                        {/* 说明文案 */}
                        <Text className="text-sm leading-5 text-muted mt-4 px-1">{pt.emailDesc}</Text>

                        {/* 解绑邮箱按钮 */}
                        {hasEmail ? (
                            <TouchableOpacity activeOpacity={0.6} onPress={openUnbindDialog} className="items-center py-3 mt-6">
                                <Text className="text-sm" style={{ color: '#E5484D' }}>{t.auth.unbindEmail}</Text>
                            </TouchableOpacity>
                        ) : null}
                    </View>
                </KeyboardAvoidingView>
            </View>

            {/* 解绑确认弹框 */}
            <Dialog isOpen={unbindDialogOpen} onOpenChange={(open) => { if (!open) closeUnbindDialog(); }}>
                <Dialog.Portal>
                    <Dialog.Overlay className="bg-black/40" />
                    <Dialog.Content isSwipeable={false}>
                        <Dialog.Title className="text-center">{t.auth.unbindEmail}</Dialog.Title>
                        <Dialog.Description className="text-center mt-1">{t.auth.unbindEmailConfirm}</Dialog.Description>
                        <View className="mt-4">
                            <Text className="text-xs text-muted mb-2">{t.auth.enterCurrentPassword}</Text>
                            <View className="flex-row items-center rounded-xl" style={{ backgroundColor: colors.background }}>
                                <TextInput
                                    className="flex-1 h-11 px-3 text-sm text-foreground"
                                    style={{ outlineStyle: 'none' } as any}
                                    value={unbindPassword}
                                    onChangeText={setUnbindPassword}
                                    placeholder={t.auth.password}
                                    placeholderTextColor={colors.textSecondary}
                                    secureTextEntry={!showUnbindPassword}
                                    returnKeyType="done"
                                    onSubmitEditing={handleUnbind}
                                />
                                <TouchableOpacity activeOpacity={0.6} onPress={toggleShowUnbindPassword} className="px-3">
                                    <MaterialCommunityIcons name={showUnbindPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textSecondary} />
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View className="flex-row justify-center gap-3 mt-5">
                            <HButton variant="ghost" size="sm" className="flex-1" onPress={closeUnbindDialog}>
                                {t.gamePlatform.cancel}
                            </HButton>
                            <HButton size="sm" className="flex-1" isDisabled={!unbindPassword || unbinding} onPress={handleUnbind} style={{ backgroundColor: '#DC2626' }}>
                                {unbinding ? t.auth.unbindEmail + '...' : t.auth.unbindEmail}
                            </HButton>
                        </View>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog>
        </>
    );
}
