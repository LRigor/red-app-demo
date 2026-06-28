/** 通用表情反应（点赞/取消）组件默认配置 */

export const EMOJI_REACTIONS_SYNC_BLOCK_MS = 1200;

export const EMOJI_REACTIONS_ACTIVE_BG = 'rgba(255, 99, 132, 0.92)'; // 默认激活底色（偏红）

export const EMOJI_REACTIONS_CHIP_FONT_SIZE = 13;

export const EMOJI_REACTIONS_PICKER_COLUMNS = 8;
export const EMOJI_REACTIONS_PICKER_WIDTH = 320;

/** 默认可选表情：可由业务侧通过 props 覆盖 */
export const EMOJI_REACTIONS_PICKER_OPTIONS = [
  '👍', '❤️', '😂', '😮', '😢', '😡', '🎉', '🔥',
  '🧧', '💰', '✨', '💎', '🙏', '👏', '✅', '❌',
] as const;

