/** 统一列表卡片布局常量，所有页面的列表行/卡片共用 */

/** 列表卡片水平外边距（Tailwind className） */
export const LIST_CARD_MX = 'mx-2';

/** 列表卡片水平内边距（Tailwind className） */
export const LIST_CARD_PX = 'px-3';

/** 列表卡片垂直内边距（Tailwind className） */
export const LIST_CARD_PY = 'py-2.5';

/** 列表卡片背景色（Tailwind className） */
export const LIST_CARD_BG = 'bg-node-cell-bg';

/** 列表卡片按压反馈（Tailwind className） */
export const LIST_CARD_PRESS = 'active:opacity-70';

/** 列表卡片分隔线（Tailwind className） */
export const LIST_CARD_DIVIDER = 'border-b border-node-divider';

/** 第一个卡片圆角（Tailwind className） */
export const LIST_CARD_FIRST = 'rounded-t-lg';

/** 最后一个卡片圆角（Tailwind className） */
export const LIST_CARD_LAST = 'rounded-b-lg';

/** 组合列表卡片 className（节点详情等） */
export function listCardClass(opts?: {
    isFirst?: boolean;
    isLast?: boolean;
    /** 紧贴游戏 Tab 面板下方的首行：顶部不设圆角，与 Tab 面板连成一块 */
    v2GameFirst?: boolean;
}): string {
    const parts = [LIST_CARD_MX, LIST_CARD_BG, LIST_CARD_PX, LIST_CARD_PY, LIST_CARD_PRESS];
    if (opts?.isFirst) {
        parts.push(opts?.v2GameFirst ? '' : LIST_CARD_FIRST);
    }
    if (opts?.isLast) parts.push(LIST_CARD_LAST);
    if (!opts?.isLast) parts.push(LIST_CARD_DIVIDER);
    return parts.filter(Boolean).join(' ');
}
