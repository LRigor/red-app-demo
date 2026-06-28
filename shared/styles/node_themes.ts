/**
 * 节点模块可切换风格主题
 *
 * 每套主题定义 --node-* CSS 变量覆盖值 + 全局语义变量覆盖值，
 * 通过 Uniwind.updateCSSVariables() 在运行时动态切换。
 * 全局变量覆盖使 Profile、Messages 等非节点页面也跟随主题变色。
 * 与 accent_themes.ts 架构对齐。
 */

import { useMemo } from 'react';
import { useThemeColor } from 'heroui-native'; // 从 CSS 变量实时获取色值
import { useUniwind } from 'uniwind'; // 直接读取当前主题模式，避免循环依赖 use_theme
import { STORAGE_KEY_NODE_THEME } from '@/shared/consts/storage_keys';

/** 节点主题需要覆盖的 CSS 变量 */
export interface NodeThemeVars {
    // ── 全局语义变量覆盖（影响所有页面的 bg-background / text-foreground 等） ──
    '--background': string;
    '--foreground': string;
    '--surface': string;
    '--surface-foreground': string;
    '--surface-secondary': string;
    '--surface-secondary-foreground': string;
    '--muted': string;
    '--default': string;
    '--default-foreground': string;
    '--border': string;
    '--separator': string;
    '--field-background': string;
    '--field-foreground': string;

    // ── 节点页面专属变量 ──
    '--node-bg': string;
    '--node-text': string;
    '--node-text-secondary': string;
    '--node-text-tertiary': string;
    '--node-accent': string;
    '--node-accent-soft': string;
    '--node-header-bg': string;
    /** header 渐变终点色（右下角） */
    '--node-header-bg-end': string;
    '--node-toolbar-bg': string;
    '--node-chip-bg': string;
    '--node-cell-bg': string;
    '--node-border': string;
    '--node-divider': string;
    '--node-reply-bg': string;
    '--node-reply-text': string;
    '--node-link': string;
    '--node-author': string;
    '--node-title': string;
    '--node-subtitle': string;
    '--node-icon': string;
    '--node-selector-active-bg': string;
    '--node-selector-active-text': string;
    '--node-selector-inactive-bg': string;
    '--node-selector-inactive-text': string;
    '--node-selector-active-border': string;
    '--node-ambient-star': string;
    '--node-ambient-text': string;
    '--node-tab-active-bg': string;
    '--node-tab-active-text': string;
    '--node-tab-inactive-text': string;
    '--node-tab-border': string;
    /** 节点卡片列表边框（比 node-border 更深，用于卡片分隔） */
    '--node-card-border': string;
}

export interface NodeTheme {
    id: string;
    /** 预览用的 hex 色值 */
    preview: string;
    light: NodeThemeVars;
    dark: NodeThemeVars;
}

/**
 * V2EX 精确配色
 * 来源：v2ex.com 实际页面取色
 */
export const NODE_THEMES: NodeTheme[] = [
    {
        id: 'v2ex',
        preview: '#333344',
        light: {
            '--background': '#e2e2e2',
            '--foreground': '#000000',
            '--surface': '#ffffff',
            '--surface-foreground': '#000000',
            '--surface-secondary': '#f5f5f5',
            '--surface-secondary-foreground': '#000000',
            '--muted': '#999999',
            '--default': '#f5f5f5',
            '--default-foreground': '#778087',
            '--border': 'rgba(0,0,0,0.07)',
            '--separator': 'rgba(0,0,0,0.07)',
            '--field-background': '#ffffff',
            '--field-foreground': '#000000',
            '--node-bg': '#e2e2e2',
            '--node-text': '#4a4a4a',
            '--node-text-secondary': '#999999',
            '--node-text-tertiary': '#cccccc',
            '--node-accent': '#778087',
            '--node-accent-soft': 'rgba(119,128,135,0.08)',
            '--node-header-bg': '#001d25',
            '--node-header-bg-end': '#0a2e38',
            '--node-toolbar-bg': '#f9f9f9',
            '--node-chip-bg': '#f5f5f5',
            '--node-cell-bg': '#ffffff',
            '--node-border': 'rgba(0,0,0,0.07)',
            '--node-divider': 'rgba(128,128,128,0.23)',
            '--node-reply-bg': '#aab0c6',
            '--node-reply-text': '#ffffff',
            '--node-link': '#03C8FF',
            '--node-author': '#778087',
            '--node-title': '#4a4a4a',
            '--node-subtitle': '#999999',
            '--node-icon': '#778087',
            '--node-selector-active-bg': '#ffffff',
            '--node-selector-active-text': '#778087',
            '--node-selector-inactive-bg': 'transparent',
            '--node-selector-inactive-text': '#999999',
            '--node-selector-active-border': 'rgba(0,0,0,0.07)',
            '--node-ambient-star': 'rgba(119,128,135,0.4)',
            '--node-ambient-text': 'rgba(0,0,0,0.35)',
            '--node-tab-active-bg': '#333344',
            '--node-tab-active-text': '#ffffff',
            '--node-tab-inactive-text': '#999999',
            '--node-tab-border': 'rgba(0,0,0,0.07)',
            '--node-card-border': 'rgba(0,0,0,0.10)',
        },
        dark: {
            '--background': '#22303c',
            '--foreground': '#c8d2dc',
            '--surface': '#18222d',
            '--surface-foreground': '#c8d2dc',
            '--surface-secondary': '#2a3845',
            '--surface-secondary-foreground': '#c8d2dc',
            '--muted': '#607080',
            '--default': '#18222d',
            '--default-foreground': '#c8d2dc',
            '--border': '#2a3845',
            '--separator': '#2a3845',
            '--field-background': '#18222d',
            '--field-foreground': '#c8d2dc',
            '--node-bg': '#22303c',
            '--node-text': '#c8d2dc',
            '--node-text-secondary': '#607080',
            '--node-text-tertiary': '#4a5a6a',
            '--node-accent': '#9caec7',
            '--node-accent-soft': 'rgba(156,174,199,0.12)',
            '--node-header-bg': '#001d25',
            '--node-header-bg-end': '#0a2e38',
            '--node-toolbar-bg': '#18222d',
            '--node-chip-bg': '#2a3845',
            '--node-cell-bg': '#18222d',
            '--node-border': '#2a3845',
            '--node-divider': '#2a3845',
            '--node-reply-bg': '#3a4854',
            '--node-reply-text': '#c8d2dc',
            '--node-link': '#03C8FF',
            '--node-author': '#c8d2dc',
            '--node-title': '#c8d2dc',
            '--node-subtitle': '#607080',
            '--node-icon': '#9caec7',
            '--node-selector-active-bg': '#18222d',
            '--node-selector-active-text': '#c8d2dc',
            '--node-selector-inactive-bg': 'transparent',
            '--node-selector-inactive-text': '#607080',
            '--node-selector-active-border': '#2a3845',
            '--node-ambient-star': 'rgba(156,174,199,0.3)',
            '--node-ambient-text': 'rgba(200,210,220,0.35)',
            '--node-tab-active-bg': '#333344',
            '--node-tab-active-text': '#ffffff',
            '--node-tab-inactive-text': '#607080',
            '--node-tab-border': '#2a3845',
            '--node-card-border': '#344556',
        },
    },
    {
        id: 'ghibli',
        preview: '#D4A574',
        light: {
            '--background': '#f5f0e8',
            '--foreground': '#5C4A3A',
            '--surface': '#FAF7F2',
            '--surface-foreground': '#5C4A3A',
            '--surface-secondary': '#F0EBE3',
            '--surface-secondary-foreground': '#5C4A3A',
            '--muted': '#9B8B78',
            '--default': '#F0EBE3',
            '--default-foreground': '#8B7355',
            '--border': 'rgba(139,115,85,0.15)',
            '--separator': 'rgba(139,115,85,0.12)',
            '--field-background': '#FAF7F2',
            '--field-foreground': '#5C4A3A',
            '--node-bg': '#f5f0e8',
            '--node-text': '#5C4A3A',
            '--node-text-secondary': '#9B8B78',
            '--node-text-tertiary': '#b0a090',
            '--node-accent': '#8B7355',
            '--node-accent-soft': 'rgba(139,115,85,0.1)',
            '--node-header-bg': '#5C4A3A',
            '--node-header-bg-end': '#7A6450',
            '--node-toolbar-bg': 'rgba(245,240,232,0.9)',
            '--node-chip-bg': 'rgba(139,115,85,0.05)',
            '--node-cell-bg': 'rgba(255,255,255,0.75)',
            '--node-border': 'rgba(139,115,85,0.08)',
            '--node-divider': 'rgba(0,0,0,0.06)',
            '--node-reply-bg': 'rgba(139,115,85,0.15)',
            '--node-reply-text': '#5C4A3A',
            '--node-link': '#8B7355',
            '--node-author': '#8B7355',
            '--node-title': '#5C4A3A',
            '--node-subtitle': '#9B8B78',
            '--node-icon': '#8B7355',
            '--node-selector-active-bg': 'rgba(139,115,85,0.12)',
            '--node-selector-active-text': '#6B553F',
            '--node-selector-inactive-bg': 'rgba(139,115,85,0.06)',
            '--node-selector-inactive-text': 'rgba(92,74,58,0.65)',
            '--node-selector-active-border': 'rgba(139,115,85,0.2)',
            '--node-ambient-star': 'rgba(139,115,85,0.4)',
            '--node-ambient-text': 'rgba(92,74,58,0.5)',
            '--node-tab-active-bg': 'rgba(255,255,255,0.75)',
            '--node-tab-active-text': '#5C4A3A',
            '--node-tab-inactive-text': '#9B8B78',
            '--node-tab-border': 'rgba(139,115,85,0.1)',
            '--node-card-border': 'rgba(139,115,85,0.15)',
        },
        dark: {
            '--background': '#0E0C1A',
            '--foreground': '#E8D5B7',
            '--surface': '#1E1C2E',
            '--surface-foreground': '#E8D5B7',
            '--surface-secondary': '#28253A',
            '--surface-secondary-foreground': '#E8D5B7',
            '--muted': 'rgba(232,213,183,0.5)',
            '--default': '#1E1C2E',
            '--default-foreground': '#E8D5B7',
            '--border': 'rgba(232,184,106,0.12)',
            '--separator': 'rgba(232,184,106,0.1)',
            '--field-background': '#1E1C2E',
            '--field-foreground': '#E8D5B7',
            '--node-bg': '#0E0C1A',
            '--node-text': '#E8D5B7',
            '--node-text-secondary': 'rgba(232,213,183,0.5)',
            '--node-text-tertiary': 'rgba(232,213,183,0.3)',
            '--node-accent': '#D4A574',
            '--node-accent-soft': 'rgba(232,184,106,0.15)',
            '--node-header-bg': '#1E1C2E',
            '--node-header-bg-end': '#2E2A42',
            '--node-toolbar-bg': 'rgba(30,28,46,0.5)',
            '--node-chip-bg': 'rgba(232,184,106,0.06)',
            '--node-cell-bg': 'rgba(20,18,32,0.6)',
            '--node-border': 'rgba(232,184,106,0.1)',
            '--node-divider': 'rgba(255,255,255,0.04)',
            '--node-reply-bg': 'rgba(232,184,106,0.15)',
            '--node-reply-text': '#D4A574',
            '--node-link': 'rgba(232,184,106,0.5)',
            '--node-author': 'rgba(232,184,106,0.6)',
            '--node-title': '#E8D5B7',
            '--node-subtitle': 'rgba(232,213,183,0.35)',
            '--node-icon': '#D4A574',
            '--node-selector-active-bg': 'rgba(212,165,116,0.15)',
            '--node-selector-active-text': '#E8C9A0',
            '--node-selector-inactive-bg': 'rgba(255,255,255,0.05)',
            '--node-selector-inactive-text': 'rgba(232,213,183,0.55)',
            '--node-selector-active-border': 'rgba(212,165,116,0.25)',
            '--node-ambient-star': 'rgba(232,184,106,0.4)',
            '--node-ambient-text': 'rgba(232,213,183,0.4)',
            '--node-tab-active-bg': 'rgba(212,165,116,0.15)',
            '--node-tab-active-text': '#E8C9A0',
            '--node-tab-inactive-text': 'rgba(232,213,183,0.55)',
            '--node-tab-border': 'rgba(212,165,116,0.15)',
            '--node-card-border': 'rgba(212,165,116,0.18)',
        },
    },
];

/** 默认节点主题 ID */
export const DEFAULT_NODE_THEME = 'v2ex';

/**
 * 从 accent 主题的全局语义变量自动派生节点 --node-* 变量。
 * 用于没有专属 nodeThemeId 的 accent 主题（如四季/纯色主题），
 * 确保节点页面的配色跟随 accent 主题变化。
 *
 * 色值层级参照 V2EX 暗色主题：
 *   背景层: bg > surface/cell > chip/border > reply-bg
 *   文字层: title/text (高对比) > secondary (中等) > tertiary (低对比)
 *   强调层: accent 用于品牌色, link/author/title 用高可读前景色
 */
/**
 * accent 主题 header 渐变色映射（hex 格式，LinearGradient 兼容）
 * 每个主题一对 [起点色, 终点色]，基于主题色相的极深色调
 */
export const ACCENT_HEADER_COLORS: Record<string, [string, string]> = {
    // 有专属节点主题的 accent（与 NODE_THEMES 中的值保持一致）
    v2ex:   ['#001d25', '#0a2e38'],
    ghibli: ['#1E1C2E', '#2E2A42'],
    // 无专属节点主题的 accent，基于主题色相的极深色调
    snow:   ['#1a2030', '#252d3a'],
    sakura: ['#2d1525', '#3a1a30'],
    rain:   ['#152030', '#1a2a3d'],
    fog:    ['#1f1a28', '#2a2535'],
    spring: ['#0d2418', '#152e22'],
    summer: ['#2a0a10', '#351218'],
    autumn: ['#2a1a08', '#352210'],
    winter: ['#0f1a2e', '#18253a'],
    blue:   ['#0a1530', '#12203d'],
    green:  ['#082018', '#102a22'],
    amber:  ['#2a1a05', '#35220a'],
    violet: ['#1a1030', '#25183d'],
    pink:   ['#2a0a1e', '#35122a'],
    teal:   ['#081e20', '#10282c'],
};

export function buildNodeVarsFromAccent(
    vars: Record<string, string>,
    isDark: boolean,
    /** 对面模式的变量，用于取深色 header 背景 */
    darkVars?: Record<string, string>,
    /** accent 主题 ID，用于查找 header 渐变色 */
    accentId?: string,
): Record<string, string> {
    const bg = vars['--background'] ?? '';
    const fg = vars['--foreground'] ?? '';
    const surface = vars['--surface'] ?? '';
    const muted = vars['--muted'] ?? '';
    const accent = vars['--accent'] ?? '';
    const accentSoft = vars['--accent-soft'] ?? '';
    const accentSoftFg = vars['--accent-soft-foreground'] ?? accent;
    const link = vars['--link'] ?? '';
    const defaultBg = vars['--default'] ?? '';
    const defaultFg = vars['--default-foreground'] ?? '';
    // 边框/分隔线使用前景色的低透明度，保持低调不抢眼
    const subtleBorder = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
    const subtleDivider = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    // header_card 始终深色背景，从 accent 映射表取 hex 色值（确保 LinearGradient 兼容）
    const hc = accentId ? ACCENT_HEADER_COLORS[accentId] : undefined;
    const headerBg = hc?.[0] ?? (isDark ? surface : (darkVars?.['--surface'] ?? surface));
    const headerBgEnd = hc?.[1] ?? headerBg;

    /*
     * V2EX dark 参照色值层级（oklch 亮度 L 值）:
     *   title/text:     0.82  (--foreground #c8d2dc)
     *   link/author:    0.82  (同 foreground)
     *   text-secondary: 0.46  (--muted #607080)
     *   text-tertiary:  0.38  (介于 muted 和 border 之间 #4a5a6a)
     *   accent:         0.70  (--node-accent #9caec7)
     *   reply-bg:       0.28  (实色 #3a4854)
     *   chip-bg/border: 0.22  (--border #2a3845)
     *   cell-bg:        0.14  (--surface #18222d)
     *   bg:             0.18  (--background #22303c)
     */
    return {
        '--node-bg': bg,
        '--node-text': fg,
        '--node-text-secondary': muted,
        '--node-text-tertiary': defaultFg,
        '--node-accent': accentSoftFg,
        '--node-accent-soft': accentSoft,
        '--node-header-bg': headerBg,   // header_card 始终深色背景（dark/light 一致）
        '--node-header-bg-end': headerBgEnd,
        '--node-toolbar-bg': surface,
        '--node-chip-bg': defaultBg,
        '--node-cell-bg': surface,
        '--node-border': subtleBorder,
        '--node-divider': subtleDivider,
        '--node-reply-bg': defaultBg,
        '--node-reply-text': fg,
        '--node-link': isDark ? link : (darkVars?.['--link'] ?? link),
        '--node-author': link,
        '--node-title': fg,
        '--node-subtitle': muted,
        '--node-icon': accentSoftFg,
        '--node-selector-active-bg': defaultBg,
        '--node-selector-active-text': fg,
        '--node-selector-inactive-bg': 'transparent',
        '--node-selector-inactive-text': muted,
        '--node-selector-active-border': subtleBorder,
        '--node-ambient-star': accentSoft,
        '--node-ambient-text': muted,
        '--node-tab-active-bg': accentSoft,
        '--node-tab-active-text': fg,
        '--node-tab-inactive-text': muted,
        '--node-tab-border': subtleBorder,
        '--node-card-border': subtleBorder,
    };
}

/** 根据 ID 查找节点主题 */
export const getNodeTheme = (id: string): NodeTheme =>
    NODE_THEMES.find((t) => t.id === id) ?? NODE_THEMES[0];

/**
 * 获取 header 渐变色 [起点, 终点]（hex 格式，LinearGradient 兼容）
 * 所有主题（含 v2ex / ghibli）都在 ACCENT_HEADER_COLORS 映射表中
 */
export function getHeaderGradient(accentId: string): [string, string] {
    return ACCENT_HEADER_COLORS[accentId] ?? ['#001d25', '#0a2e38'];
}

// ── 轻量 hook：给 Icon color / placeholderTextColor 等 JS prop 提供节点主题色值 ──

/** 节点模块常用色值（仅给不支持 className 的 JS prop 用） */
export function useNodeColors() {
    const { theme } = useUniwind();
    const isDark = theme === 'dark';
    const valid = (v: string) => (v === 'invalid' ? '' : v);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const color = (name: string) => valid(useThemeColor(name as unknown as 'accent') as string);
    const textSecondary = color('node-text-secondary');
    const textTertiary = color('node-text-tertiary');
    const border = color('node-border');
    const divider = color('node-divider');
    const tabBorder = color('node-tab-border');
    const tabActiveText = color('node-tab-active-text');
    const tabInactiveText = color('node-tab-inactive-text');
    const icon = color('node-icon');
    const accent = color('node-accent');

    return useMemo(() => {
        // CSS 变量读取失败时，从 buildNodeVarsFromAccent 重新派生
        const fallback = () => {
            const { getAccentId } = require('@/shared/hooks/use_theme');
            const { getAccentTheme } = require('@/shared/styles/accent_themes');
            const accentTheme = getAccentTheme(getAccentId());
            if (accentTheme?.nodeThemeId) {
                const nt = isDark ? getNodeTheme(accentTheme.nodeThemeId).dark : getNodeTheme(accentTheme.nodeThemeId).light;
                return nt;
            }
            const vars = isDark
                ? (accentTheme.dark as unknown as Record<string, string>)
                : (accentTheme.light as unknown as Record<string, string>);
            const darkVars = accentTheme.dark as unknown as Record<string, string>;
            return buildNodeVarsFromAccent(vars, isDark, darkVars, getAccentId()) as unknown as NodeThemeVars;
        };
        const fb = (!textSecondary && !accent) ? fallback() : null;
        return {
            textSecondary: textSecondary || fb?.['--node-text-secondary'] || 'transparent',
            textTertiary: textTertiary || fb?.['--node-text-tertiary'] || 'transparent',
            border: border || fb?.['--node-border'] || 'transparent',
            divider: divider || fb?.['--node-divider'] || 'transparent',
            tabBorder: tabBorder || fb?.['--node-tab-border'] || 'transparent',
            tabActiveText: tabActiveText || fb?.['--node-tab-active-text'] || 'transparent',
            tabInactiveText: tabInactiveText || fb?.['--node-tab-inactive-text'] || 'transparent',
            icon: icon || fb?.['--node-icon'] || 'transparent',
            accent: accent || fb?.['--node-accent'] || 'transparent',
        };
    }, [isDark, textSecondary, textTertiary, border, divider, tabBorder, tabActiveText, tabInactiveText, icon, accent]);
}
