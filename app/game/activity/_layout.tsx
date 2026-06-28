import { Stack } from 'expo-router';
import { useThemeColor } from 'heroui-native';

import { THEME_KEY_BACKGROUND } from '@/shared/styles/colors';

export default function ActivityLayout() {
  const bg = useThemeColor(THEME_KEY_BACKGROUND);
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'ios_from_right',
        contentStyle: { backgroundColor: bg },
      }}
    />
  );
}
