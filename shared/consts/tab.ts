/**
 * Tab 栏配置 — 路由名、图标映射、导航栏高度。
 * 仅 Tab 栏相关组件和布局使用，与业务逻辑解耦。
 */
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { IS_IOS } from './platform';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Tab 栏图标尺寸 */
export const TAB_ICON_SIZE = 28;

/** 频道页顶部导航栏高度（不含安全区），iOS 44pt / Android 56dp */
export const NAV_BAR_HEIGHT = IS_IOS ? 44 : 56;

// ─── Tab 路由名 ──────────────────────────────────────

export const TAB_HOME = 'index'; // 首页
export const TAB_GAMES = 'games'; // 游戏中心
export const TAB_ADMIN = 'admin'; // 管理
export const TAB_PROFILE = 'profile'; // 我的

// ─── Tab 图标 ────────────────────────────────────────

/** 各 Tab 对应的图标配置 */
export const TAB_ICONS: Record<string, { outline: IconName; filled: IconName }> = {
    [TAB_HOME]: { outline: 'home-variant-outline', filled: 'home-variant' },
    [TAB_GAMES]: { outline: 'gamepad-variant-outline', filled: 'gamepad-variant' },
    [TAB_ADMIN]: { outline: 'account-cog-outline', filled: 'account-cog' },
    [TAB_PROFILE]: { outline: 'account-outline', filled: 'account' },
};
