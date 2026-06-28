import { Stack } from 'expo-router';

import { useTheme } from '@/shared/hooks/use_theme';

export default function ProfileLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'ios_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
