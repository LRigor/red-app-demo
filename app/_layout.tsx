import '@/shared/utility/xenv/ssr_polyfill';
import '../global.css'; // Uniwind + Tailwind v4 + HeroUI style entry

import { ThemeProvider as NavThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import type { HeroUINativeConfig } from 'heroui-native';
import { HeroUINativeProvider, useThemeColor } from 'heroui-native';
import { ActivityIndicator, Platform, useColorScheme, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';
import { SWRConfig } from 'swr';

import GameFloatingProvider from '@/features/game_floating/game_floating_provider';
import EntryIdrPopupHost from '@/features/launch/entry_idr_popup_host';
import { getSetting } from '@/service/db/settings_repo';
import { STORAGE_KEY_THEME_MODE } from '@/shared/consts/storage_keys';
import { useAppBootstrap } from '@/shared/hooks/app/use_app_bootstrap';
import { useAuthGuard } from '@/shared/hooks/app/use_auth_guard';
import { usePushBootstrap } from '@/shared/hooks/app/use_push_bootstrap';
import { useStartupBootstrap } from '@/shared/hooks/app/use_startup_bootstrap';
import { useSystemUiSync } from '@/shared/hooks/app/use_system_ui_sync';
import { navDarkTheme, navLightTheme, useTheme } from '@/shared/hooks/use_theme';
import { useWsBootstrap } from '@/shared/hooks/ws';
import { THEME_KEY_BACKGROUND } from '@/shared/styles/colors';
import { AppleModalProvider } from '@/shared/ui/apple/modal/apple_modal';
import { AppleToastProvider } from '@/shared/ui/apple/toast/apple_toast';
import ThemeDecoration from '@/shared/ui/theme_decoration';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = { initialRouteName: '(tabs)' };

const heroUiConfig: HeroUINativeConfig = {
    textProps: {
        allowFontScaling: true,
        maxFontSizeMultiplier: 1.3,
    },
    toast: {
        defaultProps: { placement: 'top', isSwipeable: false, animation: 'disabled' },
    },
    devInfo: { stylingPrinciples: false },
};

SplashScreen.preventAutoHideAsync();

const swrConfig = {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
};

export default function RootLayout() {
    const { ready } = useStartupBootstrap();
    usePushBootstrap();

    if (!ready) return <BootSplash />;

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SWRConfig value={swrConfig}>
                <HeroUINativeProvider config={heroUiConfig}>
                    <AppleToastProvider>
                        <AppleModalProvider>
                            <RootLayoutNav />
                        </AppleModalProvider>
                    </AppleToastProvider>
                </HeroUINativeProvider>
            </SWRConfig>
        </GestureHandlerRootView>
    );
}

function BootSplash() {
    const colorScheme = useColorScheme();
    const savedMode = getSetting(STORAGE_KEY_THEME_MODE);
    const showDark = savedMode === 'dark' || (savedMode !== 'light' && colorScheme === 'dark');
    return (
        <View style={{ flex: 1, backgroundColor: showDark ? '#0a0a14' : '#f5f5f7', alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator size="large" color={showDark ? '#8b5cf6' : '#6366f1'} />
        </View>
    );
}

function RootLayoutNav() {
    useAppBootstrap();
    useWsBootstrap();
    useAuthGuard();

    const { isDark } = useTheme();
    const bgColor = useThemeColor(THEME_KEY_BACKGROUND);
    useSystemUiSync(bgColor);

    return (
        <NavThemeProvider value={isDark ? navDarkTheme : navLightTheme}>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <GameFloatingProvider>
                <View style={{ flex: 1 }}>
                    <View style={Platform.OS === 'web' ? { flex: 1, width: '100%', maxWidth: 430, alignSelf: 'center', overflow: 'hidden', backgroundColor: bgColor } : { flex: 1 }}>
                        <Stack screenOptions={{ contentStyle: { backgroundColor: bgColor }, animation: 'ios_from_right' }}>
                            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                            <Stack.Screen name="auth" options={{ headerShown: false, presentation: 'card' }} />
                            <Stack.Screen name="channel" options={{ headerShown: false, presentation: 'card' }} />
                            <Stack.Screen name="game" options={{ headerShown: false, presentation: 'card' }} />
                            <Stack.Screen name="profile" options={{ headerShown: false, presentation: 'card' }} />
                        </Stack>
                        <ThemeDecoration />
                    </View>
                </View>
            </GameFloatingProvider>
            <EntryIdrPopupHost />
        </NavThemeProvider>
    );
}
