import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';

import { useLanguage } from '@/shared/hooks/use_language';

export default function NotFoundScreen() {
  const { t } = useLanguage();

  return (
    <>
      <Stack.Screen options={{ title: t.notFound.title }} />
      <View className="flex-1 items-center justify-center p-5 bg-background">
        <Text className="text-xl font-bold text-foreground">{t.notFound.message}</Text>
        <Link href="/">
          <View className="mt-4 py-4">
            <Text className="text-sm text-primary">{t.notFound.goHome}</Text>
          </View>
        </Link>
      </View>
    </>
  );
}
