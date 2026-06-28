import { DarkTheme as NavDarkTheme, DefaultTheme as NavDefaultTheme } from '@react-navigation/native';

import { lightColors, darkColors } from './colors';

export type ThemeMode = 'auto' | 'light' | 'dark';

export const navLightTheme = {
  ...NavDefaultTheme,
  colors: { ...NavDefaultTheme.colors, primary: lightColors.primary, background: lightColors.background, card: lightColors.card, text: lightColors.text, border: lightColors.border },
};

export const navDarkTheme = {
  ...NavDarkTheme,
  colors: { ...NavDarkTheme.colors, primary: darkColors.primary, background: darkColors.background, card: darkColors.card, text: darkColors.text, border: darkColors.border },
};
