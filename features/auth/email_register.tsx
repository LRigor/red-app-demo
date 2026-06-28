import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { PressableFeedback } from 'heroui-native';
import React from 'react';
import { ActivityIndicator, KeyboardAvoidingView, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { openEmailLogin } from '@/shared/consts/navigation';
import { IS_IOS } from '@/shared/consts/platform';
import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';
import type { EmailRegisterState } from '@/shared/types/auth';

function FieldStatus({ valid, show, errorMsg }: { valid: boolean; show: boolean; errorMsg: string }) {
    if (!show) return null;
    return (
        <View className="flex-row items-center gap-1 mt-1">
            <MaterialCommunityIcons name={valid ? 'check-circle' : 'alert-circle'} size={14} color={valid ? '#22C55E' : '#E5484D'} />
            <Text className="text-xs" style={{ color: valid ? '#22C55E' : '#E5484D' }}>{valid ? '' : errorMsg}</Text>
        </View>
    );
}

export default function EmailRegisterSkinDefault({ f, isDisabled, emailValid, passwordValid, confirmValid, setField, handleSubmit, handleBackPress }: EmailRegisterState) {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const { t } = useLanguage();

    return (
        <View className="flex-1 bg-background">
            <View className="flex-row items-center px-4 pb-3 bg-background" style={{ paddingTop: insets.top }}>
                <PressableFeedback onPress={handleBackPress} className="w-9 h-9 rounded-full items-center justify-center">
                    <MaterialCommunityIcons name="arrow-left" size={22} color={colors.text} />
                </PressableFeedback>
                <Text className="flex-1 text-base leading-6 font-bold text-center text-primary">{t.auth.emailRegister}</Text>
                <View className="w-9" />
            </View>
            <KeyboardAvoidingView className="flex-1" behavior={IS_IOS ? 'padding' : 'height'} keyboardVerticalOffset={IS_IOS ? 12 : 0}>
                <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="px-6 pt-8 pb-12 gap-5" style={{ paddingBottom: insets.bottom }}>
                    <View className="items-center mb-2">
                        <View className="w-16 h-16 rounded-2xl items-center justify-center mb-3" style={{ backgroundColor: colors.primary + '15' }}>
                            <MaterialCommunityIcons name="email-plus-outline" size={32} color={colors.primary} />
                        </View>
                        <Text className="text-sm" style={{ color: colors.textSecondary }}>{t.auth.emailRegister}</Text>
                    </View>

                    {/* 邮箱 */}
                    <View className="gap-1.5">
                        <Text className="text-sm font-medium text-foreground">{t.auth.email}</Text>
                        <View className="flex-row items-center h-12 px-4 rounded-xl" style={{ backgroundColor: colors.card, borderWidth: f.touched.email && !emailValid ? 1 : 0, borderColor: '#E5484D' }}>
                            <MaterialCommunityIcons name="email-outline" size={18} color={colors.textSecondary} style={{ marginRight: 10 }} />
                            <TextInput className="flex-1 text-base text-foreground" style={{ outlineStyle: 'none' } as any} value={f.email} onChangeText={(v) => setField(d => { d.email = v; d.error = ''; })} onBlur={() => setField(d => { d.touched.email = true; })} placeholder={t.auth.emailPlaceholder} placeholderTextColor={colors.textSecondary} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} returnKeyType="next" />
                            {f.touched.email && f.email.length > 0 && <MaterialCommunityIcons name={emailValid ? 'check-circle' : 'alert-circle'} size={18} color={emailValid ? '#22C55E' : '#E5484D'} />}
                        </View>
                        <FieldStatus valid={emailValid} show={f.touched.email && f.email.length > 0 && !emailValid} errorMsg={t.auth.invalidEmail} />
                    </View>

                    {/* 密码 */}
                    <View className="gap-1.5">
                        <Text className="text-sm font-medium text-foreground">{t.auth.password}</Text>
                        <View className="flex-row items-center h-12 px-4 rounded-xl" style={{ backgroundColor: colors.card, borderWidth: f.touched.password && !passwordValid ? 1 : 0, borderColor: '#E5484D' }}>
                            <MaterialCommunityIcons name="lock-outline" size={18} color={colors.textSecondary} style={{ marginRight: 10 }} />
                            <TextInput className="flex-1 text-base text-foreground" style={{ outlineStyle: 'none' } as any} value={f.password} onChangeText={(v) => setField(d => { d.password = v; d.error = ''; })} onBlur={() => setField(d => { d.touched.password = true; })} placeholder={t.auth.passwordPlaceholder} placeholderTextColor={colors.textSecondary} secureTextEntry={!f.showPassword} returnKeyType="next" />
                            <PressableFeedback onPress={() => setField(d => { d.showPassword = !d.showPassword; })} className="p-1">
                                <MaterialCommunityIcons name={f.showPassword ? 'eye-off' : 'eye'} size={18} color={colors.textSecondary} />
                            </PressableFeedback>
                        </View>
                        <FieldStatus valid={passwordValid} show={f.touched.password && f.password.length > 0 && !passwordValid} errorMsg={t.auth.passwordTooShort} />
                    </View>

                    {/* 确认密码 */}
                    <View className="gap-1.5">
                        <Text className="text-sm font-medium text-foreground">{t.auth.confirmPassword}</Text>
                        <View className="flex-row items-center h-12 px-4 rounded-xl" style={{ backgroundColor: colors.card, borderWidth: f.touched.confirm && !confirmValid ? 1 : 0, borderColor: '#E5484D' }}>
                            <MaterialCommunityIcons name="lock-check-outline" size={18} color={colors.textSecondary} style={{ marginRight: 10 }} />
                            <TextInput className="flex-1 text-base text-foreground" style={{ outlineStyle: 'none' } as any} value={f.confirmPassword} onChangeText={(v) => setField(d => { d.confirmPassword = v; d.error = ''; })} onBlur={() => setField(d => { d.touched.confirm = true; })} placeholder={t.auth.confirmPasswordPlaceholder} placeholderTextColor={colors.textSecondary} secureTextEntry={!f.showConfirm} returnKeyType="done" onSubmitEditing={handleSubmit} />
                            <PressableFeedback onPress={() => setField(d => { d.showConfirm = !d.showConfirm; })} className="p-1">
                                <MaterialCommunityIcons name={f.showConfirm ? 'eye-off' : 'eye'} size={18} color={colors.textSecondary} />
                            </PressableFeedback>
                        </View>
                        <FieldStatus valid={confirmValid} show={f.touched.confirm && f.confirmPassword.length > 0 && !confirmValid} errorMsg={t.auth.passwordMismatch} />
                    </View>

                    {f.error ? (
                        <View className="flex-row items-center justify-center gap-1.5 py-2 px-4 rounded-xl" style={{ backgroundColor: '#E5484D15' }}>
                            <MaterialCommunityIcons name="alert-circle" size={16} color="#E5484D" />
                            <Text className="text-xs font-medium" style={{ color: '#E5484D' }}>{f.error}</Text>
                        </View>
                    ) : null}

                    <TouchableOpacity activeOpacity={0.8} disabled={isDisabled} onPress={handleSubmit} className="h-14 rounded-2xl items-center justify-center mt-1" style={{ backgroundColor: isDisabled ? colors.border : colors.primary }}>
                        {f.submitting ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text className="text-base font-semibold" style={{ color: isDisabled ? colors.textSecondary : '#FFFFFF' }}>{t.auth.emailRegister}</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity activeOpacity={0.7} onPress={openEmailLogin} className="items-center py-2">
                        <Text className="text-sm" style={{ color: colors.primary }}>{t.auth.hasAccount}</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}
