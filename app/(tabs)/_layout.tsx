import { Tabs } from 'expo-router';

import CustomTabBar from '@/features/tab_bar/custom_tab_bar';
import { TAB_ADMIN, TAB_GAMES, TAB_HOME, TAB_PROFILE } from '@/shared/consts/tab';
import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';

export default function TabLayout() {
    const { t } = useLanguage();
    const { colors } = useTheme();

    return (
        <Tabs
            tabBar={(props) => <CustomTabBar {...props} />}
            screenOptions={{
                sceneStyle: { backgroundColor: colors.background },
                headerShown: false,
                freezeOnBlur: true,
            }}>
            <Tabs.Screen name={TAB_HOME} options={{ title: t.tabs.home, freezeOnBlur: false }} />
            <Tabs.Screen name={TAB_GAMES} options={{ title: t.tabs.games }} />
            <Tabs.Screen name={TAB_ADMIN} options={{ title: t.admin.title }} />
            <Tabs.Screen name={TAB_PROFILE} options={{ title: t.tabs.profile }} />
        </Tabs>
    );
}
