import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import { useThemeColor } from 'heroui-native';

import { THEME_KEY_BACKGROUND } from '@/shared/styles/colors';

export default function ChannelLayout() {
    const bg = useThemeColor(THEME_KEY_BACKGROUND);
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                animation: Platform.OS === 'android' ? 'fade' : 'ios_from_right',
                animationDuration: Platform.OS === 'android' ? 150 : undefined,
                contentStyle: { backgroundColor: bg },
                // Web 端不支持原生 detach，但确保返回时卸载避免后台持续渲染
                freezeOnBlur: true,
            }}
        />
    );
}
