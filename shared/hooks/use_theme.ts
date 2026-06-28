import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useThemeColor } from 'heroui-native';
import { Uniwind, useUniwind } from 'uniwind';
import useSWR from 'swr';

import { DEFAULT_ACCENT_THEME, getAccentTheme } from '@/shared/styles/accent_themes';
import { type ThemeColors, lightColors, darkColors, THEME_KEY_ACCENT } from '@/shared/styles/colors';
import { STORAGE_KEY_ACCENT_THEME, STORAGE_KEY_NODE_THEME, STORAGE_KEY_THEME_MODE } from '@/shared/consts/storage_keys';
import { setNodeThemeGlobal } from '@/features/settings/use_node_theme';
import { buildNodeVarsFromAccent } from '@/shared/styles/node_themes';
import { ThemeMode } from '@/shared/styles/theme';
import { getSetting, setSetting } from '@/service/db/settings_repo';
import { getRuntimeDefaultThemeMode } from '@/shared/consts/runtime_config';

export { ThemeMode } from '@/shared/styles/theme';
export { navLightTheme, navDarkTheme } from '@/shared/styles/theme';

/* ============================================================
 * Accent 主题管理（模块级单例，避免全局重渲染）
 * ============================================================ */
let _accentId = DEFAULT_ACCENT_THEME;
const _accentListeners = new Set<(id: string) => void>();

export function getAccentId() { return _accentId; }

/** 响应式获取当前 accent 主题 ID（订阅变更自动重渲染） */
export function useAccentId(): string {
  return useSyncExternalStore(onAccentChange, getAccentId, getAccentId);
}

export function onAccentChange(fn: (id: string) => void) {
  _accentListeners.add(fn);
  return () => { _accentListeners.delete(fn); };
}

function applyAccentVars(themeId: string) {
  if (typeof window === 'undefined') return;
  const accent = getAccentTheme(themeId);
  Uniwind.updateCSSVariables('light', accent.light as unknown as Record<string, string>);
  Uniwind.updateCSSVariables('dark', accent.dark as unknown as Record<string, string>);
  if (accent.nodeThemeId) {
    // 有专属节点主题时联动切换
    setNodeThemeGlobal(accent.nodeThemeId);
  } else {
    // 无专属节点主题时，从 accent 变量自动派生 --node-* 变量
    setSetting(STORAGE_KEY_NODE_THEME, '');
    const darkAccentVars = accent.dark as unknown as Record<string, string>;
    const lightNodeVars = buildNodeVarsFromAccent(accent.light as unknown as Record<string, string>, false, darkAccentVars, themeId);
    const darkNodeVars = buildNodeVarsFromAccent(darkAccentVars, true, undefined, themeId);
    Uniwind.updateCSSVariables('light', lightNodeVars);
    Uniwind.updateCSSVariables('dark', darkNodeVars);
  }
}

export function setAccentThemeGlobal(id: string) {
  _accentId = id;
  setSetting(STORAGE_KEY_ACCENT_THEME, id);
  applyAccentVars(id);
  _accentListeners.forEach(fn => fn(id));
}

// 模块加载时只做最低限度的同步恢复（MMKV 是同步的，此时 db 可能还没初始化）
// 真正的主题恢复在 rehydrateAccentTheme() 中完成（db 就绪后调用）
const _earlyAccent = getSetting(STORAGE_KEY_ACCENT_THEME) ?? DEFAULT_ACCENT_THEME;
_accentId = _earlyAccent;
applyAccentVars(_earlyAccent);

/**
 * db 就绪后必须调用：从 SQLite 读取主题并应用，这是唯一可信的数据源。
 * SplashScreen 在此之后才 hide，所以用户不会看到闪烁。
 */
export function rehydrateAccentTheme() {
  const saved = getSetting(STORAGE_KEY_ACCENT_THEME) ?? DEFAULT_ACCENT_THEME;
  _accentId = saved;
  applyAccentVars(saved);
  _accentListeners.forEach(fn => fn(saved));
}

/* ============================================================
 * useTheme — SWR 驱动的明暗主题 hook
 * ============================================================ */

const DEFAULT_MODE: ThemeMode = (getRuntimeDefaultThemeMode() as ThemeMode)
  || (process.env.EXPO_PUBLIC_DEFAULT_THEME_MODE as ThemeMode)
  || 'auto';

// 模块加载时用 MMKV 做初步恢复（避免白屏），db 就绪后 SWR revalidate 会通过 loadMode 从 db 读正确值
const _initialMode: ThemeMode = (() => {
  if (typeof window === 'undefined') return DEFAULT_MODE;
  const val = getSetting(STORAGE_KEY_THEME_MODE);
  if (val === 'auto' || val === 'light' || val === 'dark') {
    Uniwind.setTheme(val === 'auto' ? 'system' : val);
    return val;
  }
  Uniwind.setTheme('system');
  return DEFAULT_MODE;
})();

function loadMode(): ThemeMode {
  const val = getSetting(STORAGE_KEY_THEME_MODE);
  if (val === 'auto' || val === 'light' || val === 'dark') return val;
  return DEFAULT_MODE;
}

export function useTheme() {
  const { theme } = useUniwind();
  const { data, mutate } = useSWR<ThemeMode>(
    'theme-mode',
    loadMode,
    { fallbackData: _initialMode, revalidateOnFocus: false, revalidateOnMount: true },
  );

  const mode = data ?? DEFAULT_MODE;
  const isDark = theme === 'dark';

  // SWR revalidate 读到持久化的值，同步应用到 Uniwind
  useEffect(() => {
    Uniwind.setTheme(mode === 'auto' ? 'system' : mode);
  }, [mode]);

  const setMode = useCallback(async (v: ThemeMode) => {
    setSetting(STORAGE_KEY_THEME_MODE, v);
    Uniwind.setTheme(v === 'auto' ? 'system' : v);
    await mutate(v, { revalidate: false });
  }, [mutate]);

  const baseColors = isDark ? darkColors : lightColors;
  const livePrimary = useThemeColor(THEME_KEY_ACCENT);
  const liveBackground = useThemeColor('background');
  const liveSurface = useThemeColor('surface');
  const liveForeground = useThemeColor('foreground');
  const liveMuted = useThemeColor('muted');
  const liveBorder = useThemeColor('border');
  const nextColors: ThemeColors = useMemo(
    () => ({
      primary: livePrimary || baseColors.primary,
      background: liveBackground || baseColors.background,
      card: liveSurface || baseColors.card,
      text: liveForeground || baseColors.text,
      textSecondary: liveMuted || baseColors.textSecondary,
      border: liveBorder || baseColors.border,
      tabBar: liveSurface || baseColors.tabBar,
      icon: liveMuted || baseColors.icon,
      iconActive: livePrimary || baseColors.iconActive,
    }),
    [baseColors, livePrimary, liveBackground, liveSurface, liveForeground, liveMuted, liveBorder],
  );

  // 引用稳定化：所有字段值不变时保持同一引用，避免 memo 组件全量重渲染
  const colorsRef = useRef(nextColors);
  const colors = useMemo(() => {
    const prev = colorsRef.current;
    const same = prev.primary === nextColors.primary
      && prev.background === nextColors.background
      && prev.card === nextColors.card
      && prev.text === nextColors.text
      && prev.textSecondary === nextColors.textSecondary
      && prev.border === nextColors.border
      && prev.tabBar === nextColors.tabBar
      && prev.icon === nextColors.icon
      && prev.iconActive === nextColors.iconActive;
    if (same) return prev;
    colorsRef.current = nextColors;
    return nextColors;
  }, [nextColors]);

  return { mode, isDark, colors, setMode };
}
