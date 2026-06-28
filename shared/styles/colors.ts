/**
 * 主题色常量
 *
 * 这些颜色值与 global.css 中的 CSS 变量保持一致。
 * 新代码推荐直接使用 Tailwind className（如 bg-background、text-foreground、bg-accent）。
 * 仅在需要传颜色值给第三方库 prop（如 <Icon color={...} />）时使用这些常量，
 * 或者使用 HeroUI 的 useThemeColor() hook 从 CSS 变量实时获取。
 */

// ─── useThemeColor() 的 CSS 变量 key ────────────────
// 传给 useThemeColor(key) 获取运行时色值，避免散落魔法字符串

export const THEME_KEY_ACCENT = 'accent';         // 品牌强调色
export const THEME_KEY_BACKGROUND = 'background'; // 页面背景色
export const THEME_KEY_SUCCESS = 'success';        // 成功提示色
export const THEME_KEY_WARNING = 'warning';        // 警告提示色
export const THEME_KEY_DANGER = 'danger';          // 危险/错误色
export type ThemeColors = {
  primary: string;
  background: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  tabBar: string;
  icon: string;
  iconActive: string;
};

export const lightColors: ThemeColors = {
  primary: '#FF2442',
  background: '#F2F2F7',
  card: '#FFFFFF',
  text: '#000000',
  textSecondary: '#8E8E93',
  border: '#C6C6C8',
  tabBar: '#FFFFFF',
  icon: '#999999',
  iconActive: '#FF2442',
};

export const darkColors: ThemeColors = {
  primary: '#FF2442',
  background: '#000000',
  card: '#1C1C1E',
  text: '#FFFFFF',
  textSecondary: '#999999',
  border: '#2C2C2E',
  tabBar: '#000000',
  icon: '#666666',
  iconActive: '#FFFFFF',
};
