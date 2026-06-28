import { useCallback, useEffect } from 'react';
import useSWR, { mutate as swrMutate } from 'swr'; // swrMutate: 全局 mutate，可按 key 匹配批量刷新所有缓存

import {
  type Locale,
  LEGACY_LOCALE_MAP,
  locales,
  defaultLocale,
} from '@/shared/consts/i18n';
import { STORAGE_KEY_LOCALE } from '@/shared/consts/storage_keys';
import { setLang } from '@/service/lang_store';
import { getSetting, setSetting } from '@/service/db/settings_repo';

/** 读取 storage 中的 locale，兼容老的 'zh' / 'zhTW' 写法并自动迁移到 'zh-CN' / 'zh-TW' */
function readStoredLocale(): Locale | null {
  const val = getSetting(STORAGE_KEY_LOCALE);
  if (!val) return null;
  if (val in locales) return val as Locale;
  const migrated = LEGACY_LOCALE_MAP[val];
  if (migrated) {
    setSetting(STORAGE_KEY_LOCALE, migrated);
    return migrated;
  }
  return null;
}

// 启动时同步恢复语言（副作用只执行一次）
const _initialLocale: Locale = (() => {
  const stored = readStoredLocale();
  if (stored) {
    setLang(stored);
    return stored;
  }
  // 首次启动（无存储记录）：将 defaultLocale 写入 SQLite，
  // 保证 OTA 热更新后 bundle 里的 env 变量不同也不会丢失语言设置
  setSetting(STORAGE_KEY_LOCALE, defaultLocale);
  setLang(defaultLocale);
  return defaultLocale;
})();

function loadLocale(): Locale {
  return readStoredLocale() ?? defaultLocale;
}

export function useLanguage() {
  const { data, mutate } = useSWR<Locale>(
    'app-locale',
    loadLocale,
    { fallbackData: _initialLocale, revalidateOnFocus: false, revalidateIfStale: false },
  );

  const locale = data ?? defaultLocale;
  const t = locales[locale].translations;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback(async (v: Locale) => {
    setLang(v);
    setSetting(STORAGE_KEY_LOCALE, v);
    await mutate(v, { revalidate: false });
    // 延迟刷新业务缓存，避免语言切换瞬间 CPU 峰值（UI 先用本地 t 对象，后台静默刷新）
    setTimeout(() => swrMutate(() => true), 300);
  }, [mutate]);

  return { locale, t, setLocale };
}
