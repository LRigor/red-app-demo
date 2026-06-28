import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { PressableFeedback } from 'heroui-native';
import React from 'react';
import { ActivityIndicator, KeyboardAvoidingView, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { openEmailRegister } from '@/shared/consts/navigation';
import { IS_IOS } from '@/shared/consts/platform';
import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';
import type { EmailLoginState } from '@/shared/types/auth';

export default function EmailLoginSkinDefault({ f, isDisabled, setField, handleSubmit, handleBackPress }: EmailLoginState) {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const { t } = useLanguage();

    return (
        <View className="flex-1 bg-background">
            <View className="flex-row items-center px-4 pb-3 bg-background" style={{ paddingTop: insets.top }}>
                <PressableFeedback onPress={handleBackPress} className="w-9 h-9 rounded-full items-center justify-center">
                    <MaterialCommunityIcons name="arrow-left" size={22} color={colors.text} />
                </PressableFeedback>
                <Text className="flex-1 text-base leading-6 font-bold text-center text-primary">{t.auth.emailLogin}</Text>
                <View className="w-9" />
            </View>
            <KeyboardAvoidingView className="flex-1" behavior={IS_IOS ? 'padding' : 'height'} keyboardVerticalOffset={IS_IOS ? 12 : 0}>
                <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="px-6 pt-8 pb-12 gap-5" style={{ paddingBottom: insets.bottom }}>
                    <View className="items-center mb-2">
                        <View className="w-16 h-16 rounded-2xl items-center justify-center mb-3" style={{ backgroundColor: colors.primary + '15' }}>
                            <MaterialCommunityIcons name="account-key-outline" size={32} color={colors.primary} />
                        </View>
                        <Text className="text-sm" style={{ color: colors.textSecondary }}>{t.auth.welcomeBack}</Text>
                    </View>

                    <View className="gap-1.5">
                        <Text className="text-sm font-medium text-foreground">{t.auth.account}</Text>
                        <View className="flex-row items-center h-12 px-4 rounded-xl" style={{ backgroundColor: colors.card }}>
                            <MaterialCommunityIcons name="account-outline" size={18} color={colors.textSecondary} style={{ marginRight: 10 }} />
                            <TextInput className="flex-1 text-base text-foreground" style={{ outlineStyle: 'none' } as any} value={f.account} onChangeText={(v) => setField(d => { d.account = v; d.error = ''; })} placeholder={t.auth.accountPlaceholder} placeholderTextColor={colors.textSecondary} autoCapitalize="none" autoCorrect={false} returnKeyType="next" />
                        </View>
                    </View>

                    <View className="gap-1.5">
                        <Text className="text-sm font-medium text-foreground">{t.auth.password}</Text>
                        <View className="flex-row items-center h-12 px-4 rounded-xl" style={{ backgroundColor: colors.card }}>
                            <MaterialCommunityIcons name="lock-outline" size={18} color={colors.textSecondary} style={{ marginRight: 10 }} />
                            <TextInput className="flex-1 text-base text-foreground" style={{ outlineStyle: 'none' } as any} value={f.password} onChangeText={(v) => setField(d => { d.password = v; d.error = ''; })} placeholder={t.auth.passwordPlaceholder} placeholderTextColor={colors.textSecondary} secureTextEntry={!f.showPassword} returnKeyType="done" onSubmitEditing={handleSubmit} />
                            <PressableFeedback onPress={() => setField(d => { d.showPassword = !d.showPassword; })} className="p-1">
                                <MaterialCommunityIcons name={f.showPassword ? 'eye-off' : 'eye'} size={18} color={colors.textSecondary} />
                            </PressableFeedback>
                        </View>
                    </View>

                    {f.error ? (
                        <View className="flex-row items-center justify-center gap-1.5 py-2 px-4 rounded-xl" style={{ backgroundColor: '#E5484D15' }}>
                            <MaterialCommunityIcons name="alert-circle" size={16} color="#E5484D" />
                            <Text className="text-xs font-medium" style={{ color: '#E5484D' }}>{f.error}</Text>
                        </View>
                    ) : null}

                    <TouchableOpacity activeOpacity={0.8} disabled={isDisabled} onPress={handleSubmit} className="h-14 rounded-2xl items-center justify-center mt-1" style={{ backgroundColor: isDisabled ? colors.border : colors.primary }}>
                        {f.submitting ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text className="text-base font-semibold" style={{ color: isDisabled ? colors.textSecondary : '#FFFFFF' }}>{t.auth.emailLogin}</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity activeOpacity={0.7} onPress={openEmailRegister} className="items-center py-2">
                        <Text className="text-sm" style={{ color: colors.primary }}>{t.auth.noAccount}</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}
