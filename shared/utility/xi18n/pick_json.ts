import { defaultLocale, LEGACY_LOCALE_MAP, locales, type Locale } from '@/shared/consts/i18n';

/** 与后端 xtrans.LangCodes 一致的语言 fallback 顺序 */
const LANG_ORDER: Locale[] = ['zh-CN', 'zh-TW', 'en', 'id', 'th', 'ja'];

function normalizeLocale(locale: string): Locale {
  if (locale in locales) return locale as Locale;
  const migrated = LEGACY_LOCALE_MAP[locale];
  if (migrated) return migrated;
  return defaultLocale;
}

function pickFromMap(obj: Record<string, unknown>, key: string): string | undefined {
  const v = obj[key];
  if (typeof v !== 'string') return undefined;
  const text = v.trim();
  return text || undefined;
}

/** 从 JSON 多语言文案中按 locale 取值；非 JSON 则原样返回 */
export function pickI18nJson(raw: string | undefined, locale: string): string | undefined {
  const text = raw?.trim();
  if (!text) return undefined;
  if (!text.startsWith('{')) return text;

  try {
    const obj = JSON.parse(text) as Record<string, unknown>;
    const lang = normalizeLocale(locale);
    return pickFromMap(obj, lang)
      ?? pickFromMap(obj, defaultLocale)
      ?? LANG_ORDER.map((code) => pickFromMap(obj, code)).find(Boolean);
  } catch {
    return text;
  }
}
