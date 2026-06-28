type AppRuntimeConfig = {
  defaultLocale?: string;
  defaultTheme?: string;
  defaultThemeMode?: string;
};

function runtime(): AppRuntimeConfig | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.__APP_CONFIG__;
}

function pickRuntimeString(value: string | undefined | null): string {
  const next = value?.trim();
  return next || '';
}

export function getRuntimeDefaultLocale(): string {
  return pickRuntimeString(runtime()?.defaultLocale);
}

export function getRuntimeDefaultTheme(): string {
  return pickRuntimeString(runtime()?.defaultTheme);
}

export function getRuntimeDefaultThemeMode(): string {
  return pickRuntimeString(runtime()?.defaultThemeMode);
}

