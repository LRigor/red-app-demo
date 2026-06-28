declare global {
  interface Window {
    __APP_CONFIG__?: {
      defaultLocale?: string;
      defaultTheme?: string;
      defaultThemeMode?: string;
    };
  }
}

export {};

