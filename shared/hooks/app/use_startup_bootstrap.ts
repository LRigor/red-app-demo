import { useEffect } from 'react';
import { Platform } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useImmer } from 'use-immer';

import { rehydrateNodeTheme } from '@/features/settings/use_node_theme';
import { rehydrateAccentTheme } from '@/shared/hooks/use_theme';

const FONT_SOURCES = Platform.OS !== 'web'
  ? { SpaceMono: require('../../../assets/fonts/SpaceMono-Regular.ttf'), ...FontAwesome.font }
  : {};

interface StartupResult {
  ready: boolean;
}

export function useStartupBootstrap(): StartupResult {
  const [loaded, error] = useFonts(FONT_SOURCES);
  const [appReady, setAppReady] = useImmer(false);

  useEffect(() => {
    if (error) console.warn('[Font] load error (non-fatal):', error);
  }, [error]);

  useEffect(() => {
    rehydrateAccentTheme();
    rehydrateNodeTheme();
    setAppReady(true);
  }, [setAppReady]);

  useEffect(() => {
    if ((loaded || error) && appReady) SplashScreen.hideAsync();
  }, [loaded, error, appReady]);

  return { ready: (loaded || !!error) && appReady };
}

