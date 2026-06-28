import type { ThemeColors } from '@/shared/styles/colors'; // UI 组件需要主题色做默认色值
import type { ReactionItem } from '@/shared/types/channel'; // 表情反应计数（与 WS 同构）

export interface EmojiReactionsToggleParams {
  /** 本次点击的 emoji */
  emoji: string;
  /** 点击后是否应该变为激活（点赞） */
  willActivate: boolean;
  /** TG 风格：每条消息最多一个 active emoji；这里是上一次的 active */
  prevActive: string | null;
}

export interface EmojiReactionsPickerProps {
  visible?: boolean;
  centered?: boolean;
  anchorY?: number;
  centerX?: number;
  closeIconColor?: string;
  options?: string[];
  columns?: number;
  width?: number;
  onVisibleChange?: (visible: boolean) => void;
}

export interface EmojiReactionsBehavior {
  /** 自己刚操作完，阻断一段时间内的外部 items 同步，避免乐观值闪烁 */
  syncBlockMs?: number;
  /** TG 风格：当前用户最多激活一个 emoji（默认 true） */
  singleActive?: boolean;
}

export interface EmojiReactionsProps {
  /** 用于识别“切换到另一条消息/另一条卡片”，变化时会重置本地乐观状态 */
  actionKey: number | string;
  items?: ReactionItem[];
  colors: ThemeColors;
  isDark?: boolean;

  chipBg?: string;
  countColor?: string;
  activeBg?: string;
  fontSize?: number;

  picker?: EmojiReactionsPickerProps;
  behavior?: EmojiReactionsBehavior;

  /** 外部可选：请求层切换 reaction（组件内部只做乐观更新与回滚） */
  onToggleRequest?: (params: EmojiReactionsToggleParams) => Promise<ReactionItem[] | void>;
}

