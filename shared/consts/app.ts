/**
 * consts/app.ts — 统一导出入口（barrel re-export）
 *
 * 历史上本文件集中了平台常量、Tab 配置、SWR key、导航函数等所有常量/工具。
 * 现已拆分为独立模块，新代码请直接导入具体模块：
 *   - @/shared/consts/platform    → 平台检测（IS_WEB / SCREEN_WIDTH 等）
 *   - @/shared/consts/tab         → Tab 栏配置（TAB_HOME / TAB_ICONS / NAV_BAR_HEIGHT 等）
 *   - @/shared/consts/swr_keys    → SWR 缓存 key（SWR_* 常量）
 *   - @/shared/consts/navigation  → 路由导航函数（pushRoute / open* 等）
 *
 * 本文件仅保留少量全局业务常量 + 向后兼容 re-export。
 */

import { APP_CONFIG } from '@/shared/consts/config';

// ─── 向后兼容 re-export ─────────────────────────────
export * from './platform';
export * from './tab';
export * from './swr_keys';
export * from './navigation';

// ─── 仅在此文件定义的全局业务常量 ─────────────────────

/** 礼包记录每页条数 */
export const RED_LOG_PAGE_SIZE = APP_CONFIG.redLogPageSize;

/** 道具记录每页条数 */
export const ITEM_LOG_PAGE_SIZE = APP_CONFIG.itemLogPageSize;

/** 频道上下文中消息缓存上限，仅供调试面板展示 */
export const MAX_CONTEXT_MESSAGES = 200;

/** 清空按钮确认超时（ms）：点击后进入确认态，超时自动恢复 */
export const CLEAR_CONFIRM_TIMEOUT = 3000;
