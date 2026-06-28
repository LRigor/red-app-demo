import { Platform } from 'react-native';

/** FlashList 向两端多画一段，礼包卡片高约 350px；安卓上降低到 250 只预渲染 1 张，减少首屏同时挂载的重卡片数 */
export const CHANNEL_FLASH_LIST_DRAW_DISTANCE = Platform.OS === 'android' ? 250 : 600;

/** FlashList 估计行高：礼包卡片 ~350px，普通消息气泡 ~80px，加权平均 */
export const CHANNEL_FLASH_LIST_ESTIMATED_ITEM_SIZE = 200;

/** 滚动回调节流：略小于 60fps，兼顾跟手与 CPU */
export const CHANNEL_FLASH_LIST_SCROLL_EVENT_THROTTLE_MS = 32;

/** 列表底部额外间距：底部工具栏高度已含安全区，此处仅补微量间隙 */
export const CHANNEL_LIST_BOTTOM_ACTION_SAFE_GAP = 8;
