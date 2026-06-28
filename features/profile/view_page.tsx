import React from 'react';
import { Modal, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Separator, useThemeColor } from 'heroui-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ProfilePageState } from '@/features/profile/types';
import AppConfigModal from '@/features/profile/view_app_config_modal';
import DeviceInfoModal from '@/features/profile/view_device_info_modal';
import ProfileHeader from '@/features/profile/view_header';
import { openBindEmail, openProfileEmail, openProfileView, openWallet } from '@/shared/consts/navigation';
import { locales, type Locale } from '@/shared/consts/i18n';
import { getAppVersion } from '@/shared/consts/profile';
import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';
import { useUser } from '@/shared/hooks/use_user';
import { THEME_KEY_ACCENT } from '@/shared/styles/colors';
import { getFloatingTabBarInset } from '@/shared/styles/tab_bar';
import ProfileMenuRow from '@/shared/ui/view_menu_row';
import ProfileMenuSection from '@/shared/ui/view_menu_section';

export default function ProfilePageSkinDefault({ ui, setUi, onVersionTap, handleRefresh, handleLogout }: ProfilePageState) {
    const insets = useSafeAreaInsets();
    const { user } = useUser();
    const { locale, t, setLocale } = useLanguage();
    const { colors } = useTheme();
    const accent = useThemeColor(THEME_KEY_ACCENT);
    const bottomInset = getFloatingTabBarInset(insets.bottom);

    return (
        <View className="flex-1 bg-background" style={{ paddingTop: insets.top, paddingBottom: bottomInset }}>
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 16, flexGrow: 1 }}
                showsVerticalScrollIndicator>
                <ProfileHeader user={user} refreshing={ui.refreshing} tapToLogin={t.profile.tapToLogin} editHint={t.profile.editHint} mockBio={t.profile.mockBio} onPress={openProfileView} onLongPress={() => setUi(d => { d.showDeviceInfo = true; })} onRefresh={handleRefresh} />

                <ProfileMenuSection title={t.auth.accountSecurity}>
                    <ProfileMenuRow icon="wallet-outline" label={t.wallet.title} value={''} onPress={openWallet} />
                    <Separator className="ml-12 mr-4" />
                    <ProfileMenuRow icon="email-outline" label={t.auth.bindEmail} value={user?.email ? t.auth.emailBound : t.auth.emailNotBound} onPress={user?.email ? openProfileEmail : openBindEmail} />
                    <Separator className="ml-12 mr-4" />
                    <ProfileMenuRow icon="cellphone" label={t.auth.bindPlatform} value={user?.hasPhone ? t.auth.phoneBound : t.auth.phoneNotBound} />
                </ProfileMenuSection>

                <ProfileMenuSection title={t.profile.language}>
                    <ProfileMenuRow
                        icon="translate"
                        label={t.profile.language}
                        value={locales[locale].label}
                        onPress={() => setUi(d => { d.showLanguagePicker = true; })}
                    />
                </ProfileMenuSection>

                <TouchableOpacity activeOpacity={0.6} onPress={handleLogout} disabled={ui.loggingOut} className="items-center py-3 mt-4">
                    <Text className="text-sm" style={{ color: colors.textSecondary }}>{t.auth.logout}</Text>
                </TouchableOpacity>

                <Pressable
                    onPress={onVersionTap}
                    accessibilityRole="button"
                    accessibilityLabel={t.common.version}
                    className="py-6 active:opacity-70"
                >
                    <Text className="text-[11px] leading-4 text-center text-muted">v{getAppVersion()}</Text>
                </Pressable>
            </ScrollView>

            <DeviceInfoModal visible={ui.showDeviceInfo} onDismiss={() => setUi(d => { d.showDeviceInfo = false; })} />
            <AppConfigModal visible={ui.showAppConfig} onDismiss={() => setUi(d => { d.showAppConfig = false; })} />
            <Modal visible={ui.showLanguagePicker} onRequestClose={() => setUi(d => { d.showLanguagePicker = false; })} animationType="fade" transparent>
                <Pressable className="flex-1 bg-black/40 justify-end" onPress={() => setUi(d => { d.showLanguagePicker = false; })}>
                    <Pressable className="rounded-t-3xl bg-background px-4 pb-6 pt-4" onPress={() => {}}>
                        <Text className="text-base font-semibold text-center mb-4" style={{ color: colors.text }}>{t.profile.language}</Text>
                        {(Object.keys(locales) as Locale[]).map((key) => {
                            const active = key === locale;
                            return (
                                <Pressable
                                    key={key}
                                    onPress={async () => {
                                        await setLocale(key);
                                        setUi(d => { d.showLanguagePicker = false; });
                                    }}
                                    className="flex-row items-center justify-between py-3"
                                >
                                    <Text style={{ color: colors.text }}>{locales[key].label}</Text>
                                    <Text style={{ color: active ? accent : colors.textSecondary }}>{active ? '✓' : ''}</Text>
                                </Pressable>
                            );
                        })}
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
}
