/**
 * 首页布局类型定义
 *
 * 支持按 app 打包配置默认布局，也支持用户自行切换。
 * 新增布局时只需：
 *   1. 在此文件追加 HomeLayoutType 枚举值
 *   2. 在 components/home/layouts/ 新增布局组件
 *   3. 在 components/home/layouts/index.ts 注册映射
 */

export const HomeLayoutType = {
  /** 探索模式：顶部双 Tab（探索 + 抢礼包）+ 瀑布流卡片 */
  Explore: 'explore',
  /** 聊天列表模式：类 Telegram 频道/消息列表 */
  ChatList: 'chatList',
} as const;

export type HomeLayoutType = (typeof HomeLayoutType)[keyof typeof HomeLayoutType];

/** 所有可用布局（用于设置页展示选项列表） */
export const HOME_LAYOUT_OPTIONS: HomeLayoutType[] = [
  HomeLayoutType.Explore,
  HomeLayoutType.ChatList,
];

/**
 * 打包时的默认布局。
 * 不同 app 变体可通过环境变量 / app.config 覆盖此值。
 */
export const HOME_LAYOUT_DEFAULT: HomeLayoutType = HomeLayoutType.ChatList;
