import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Dialog, Button as HButton, PressableFeedback } from 'heroui-native';
import React from 'react';
import { ActivityIndicator, KeyboardAvoidingView, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IS_IOS } from '@/shared/consts/platform';
import type { BindEmailState } from '@/shared/types/auth';
import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';
import { hapticLight } from '@/shared/utility/xhaptic';

export default function BindEmailSkinDefault({ isChange, pageTitle, f, isDisabled, setField, handleSubmit, handleUnbind, handleBackPress }: BindEmailState) {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const { t } = useLanguage();

    return (
        <View className="flex-1 bg-background">
            <View className="flex-row items-center px-4 pb-3 bg-background" style={{ paddingTop: insets.top }}>
                <PressableFeedback onPress={handleBackPress} className="w-9 h-9 rounded-full items-center justify-center">
                    <MaterialCommunityIcons name="arrow-left" size={22} color={colors.text} />
                </PressableFeedback>
                <Text className="flex-1 text-base leading-6 font-bold text-center text-primary">{pageTitle}</Text>
                <View className="w-9" />
            </View>
            <KeyboardAvoidingView className="flex-1" behavior={IS_IOS ? 'padding' : 'height'} keyboardVerticalOffset={IS_IOS ? 12 : 0}>
                <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="px-6 pt-6 pb-12 gap-5" style={{ paddingBottom: insets.bottom }}>
                    {/* 邮箱 */}
                    <View className="gap-2">
                        <Text className="text-sm font-medium text-foreground">{t.auth.email}</Text>
                        <TextInput
                            className="h-12 px-4 rounded-xl text-base text-foreground"
                            style={{ backgroundColor: colors.card, outlineStyle: 'none' } as any}
                            value={f.email}
                            onChangeText={(v) => setField(d => { d.email = v; })}
                            placeholder={t.auth.email}
                            placeholderTextColor={colors.textSecondary}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                            returnKeyType="next"
                        />
                    </View>

                    {/* 密码 */}
                    <View className="gap-2">
                        <Text className="text-sm font-medium text-foreground">{t.auth.password}</Text>
                        <View className="flex-row items-center rounded-xl" style={{ backgroundColor: colors.card }}>
                            <TextInput
                                className="flex-1 h-12 px-4 text-base text-foreground"
                                style={{ outlineStyle: 'none' } as any}
                                value={f.password}
                                onChangeText={(v) => setField(d => { d.password = v; })}
                                placeholder={t.auth.password}
                                placeholderTextColor={colors.textSecondary}
                                secureTextEntry={!f.showPassword}
                                returnKeyType="next"
                            />
                            <TouchableOpacity activeOpacity={0.6} onPress={() => setField(d => { d.showPassword = !d.showPassword; })} className="px-3">
                                <MaterialCommunityIcons name={f.showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <Text className="text-xs text-muted -mt-3 px-1">{t.auth.passwordRuleHint}</Text>

                    {/* 确认密码 */}
                    <View className="gap-2">
                        <Text className="text-sm font-medium text-foreground">{t.auth.confirmPassword}</Text>
                        <View className="flex-row items-center rounded-xl" style={{ backgroundColor: colors.card }}>
                            <TextInput
                                className="flex-1 h-12 px-4 text-base text-foreground"
                                style={{ outlineStyle: 'none' } as any}
                                value={f.confirmPassword}
                                onChangeText={(v) => setField(d => { d.confirmPassword = v; })}
                                placeholder={t.auth.confirmPassword}
                                placeholderTextColor={colors.textSecondary}
                                secureTextEntry={!f.showConfirmPassword}
                                returnKeyType="done"
                                onSubmitEditing={handleSubmit}
                            />
                            <TouchableOpacity activeOpacity={0.6} onPress={() => setField(d => { d.showConfirmPassword = !d.showConfirmPassword; })} className="px-3">
                                <MaterialCommunityIcons name={f.showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {f.error ? <Text className="text-xs text-center" style={{ color: '#E5484D' }}>{f.error}</Text> : null}

                    <TouchableOpacity activeOpacity={0.8} disabled={isDisabled} onPress={handleSubmit} className="h-14 rounded-2xl items-center justify-center mt-2" style={{ backgroundColor: isDisabled ? colors.border : colors.primary }}>
                        {f.submitting ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                            <Text className="text-base font-semibold" style={{ color: isDisabled ? colors.textSecondary : '#FFFFFF' }}>{pageTitle}</Text>
                        )}
                    </TouchableOpacity>

                    {isChange && (
                        <TouchableOpacity activeOpacity={0.6} onPress={() => { hapticLight(); setField(d => { d.unbindDialogOpen = true; }); }} className="items-center py-3 mt-2">
                            <Text className="text-sm" style={{ color: '#E5484D' }}>{t.auth.unbindEmail}</Text>
                        </TouchableOpacity>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>

            <Dialog isOpen={f.unbindDialogOpen} onOpenChange={(open) => { if (!open) setField(d => { d.unbindDialogOpen = false; d.unbindPassword = ''; d.showUnbindPassword = false; }); }}>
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
                                    value={f.unbindPassword}
                                    onChangeText={(v) => setField(d => { d.unbindPassword = v; })}
                                    placeholder={t.auth.password}
                                    placeholderTextColor={colors.textSecondary}
                                    secureTextEntry={!f.showUnbindPassword}
                                    returnKeyType="done"
                                    onSubmitEditing={handleUnbind}
                                />
                                <TouchableOpacity activeOpacity={0.6} onPress={() => setField(d => { d.showUnbindPassword = !d.showUnbindPassword; })} className="px-3">
                                    <MaterialCommunityIcons name={f.showUnbindPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textSecondary} />
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View className="flex-row justify-center gap-3 mt-5">
                            <HButton variant="ghost" size="sm" className="flex-1" onPress={() => setField(d => { d.unbindDialogOpen = false; d.unbindPassword = ''; d.showUnbindPassword = false; })}>
                                {t.gamePlatform.cancel}
                            </HButton>
                            <HButton size="sm" className="flex-1" isDisabled={!f.unbindPassword || f.unbinding} onPress={handleUnbind} style={{ backgroundColor: '#DC2626' }}>
                                {f.unbinding ? t.auth.unbindEmail + '...' : t.auth.unbindEmail}
                            </HButton>
                        </View>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog>
        </View>
    );
}
