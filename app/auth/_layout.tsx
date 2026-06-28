import { Stack } from 'expo-router'; // 文件路由导航栈
import { useThemeColor } from 'heroui-native';

import { THEME_KEY_BACKGROUND } from '@/shared/styles/colors';

export default function AuthLayout() {
  const bg = useThemeColor(THEME_KEY_BACKGROUND);
  return (
    <Stack screenOptions={{
      headerShown: false,
      animation: 'ios_from_right',
      contentStyle: { backgroundColor: bg },
    }} />
  );
}
