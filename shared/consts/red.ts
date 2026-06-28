// ─── Emoji 表情面板（通用，被 styles/emoji_picker.ts 等非礼包组件引用） ───

/** 长按可选 emoji 列表（与 EmojiReactions 面板一致） */
export const REDPACKET_EMOJI_PICKER_OPTIONS = [
    '❤️', '🔥', '👍', '🥰', '👏',
    '😍', '🏆', '💩', '⚡', '😘',
    '🕊️', '💘',
] as const;

export const REDPACKET_EMOJI_PICKER_COLUMNS = 6;
export const REDPACKET_EMOJI_BUTTON_SIZE = 32;
export const REDPACKET_EMOJI_PICKER_GAP = 6;
export const REDPACKET_EMOJI_PICKER_PADDING_X = 20;
export const REDPACKET_EMOJI_PICKER_CLOSE_WIDTH = 28;
export const REDPACKET_EMOJI_PICKER_CONTENT_GAP = 8;

/** 面板总宽度（列宽 + 间距 + 内边距 + 关闭钮 + 间隙） */
export const REDPACKET_EMOJI_PICKER_WIDTH =
    REDPACKET_EMOJI_PICKER_COLUMNS * REDPACKET_EMOJI_BUTTON_SIZE
    + (REDPACKET_EMOJI_PICKER_COLUMNS - 1) * REDPACKET_EMOJI_PICKER_GAP
    + REDPACKET_EMOJI_PICKER_PADDING_X
    + REDPACKET_EMOJI_PICKER_CLOSE_WIDTH
    + REDPACKET_EMOJI_PICKER_CONTENT_GAP;

/** 选中态芯片背景（频道主题蓝） */
export const REDPACKET_EMOJI_ACTIVE_REACTION_BG = '#2F7DC1';

export const REDPACKET_EMOJI_REACTION_CHIP_FONT_SIZE = 13;
