/**
 * 聊天列表时间格式化（类 Telegram 风格）
 * - 1 分钟内 → "刚刚"
 * - 今天 → "HH:mm"
 * - 昨天 → "昨天"
 * - 更早 → "MM/DD"
 *
 * 时区计算复用 format.ts 的 toLocal，固定 UTC+7。
 */
import { OFFSET_HOURS, pad2, toLocal } from './format';

interface ChatTimeLabels {
  justNow: string;
  yesterday: string;
}

/** 获取 UTC+7 下「今天 00:00」和「昨天 00:00」的 UTC 毫秒时间戳 */
function getDayBounds() {
    const now = toLocal(Date.now())!;
    const todayLocalMs = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const today = todayLocalMs - OFFSET_HOURS * 3_600_000;
    return { today, yesterday: today - 86_400_000 };
}

/**
 * 将毫秒时间戳格式化为聊天列表所需的短时间文案。
 * @param tsMs 毫秒级时间戳
 * @param labels i18n 文案（justNow / yesterday）
 */
export function formatChatTime(tsMs: number, labels: ChatTimeLabels): string {
  if (!tsMs || tsMs <= 0) return '';

  const d = new Date(tsMs);
  if (isNaN(d.getTime())) return '';

  const diffMs = Date.now() - tsMs;

  if (diffMs < 60_000 && diffMs >= 0) return labels.justNow;

  const { today, yesterday } = getDayBounds();

  if (tsMs >= today) {
    const ld = toLocal(tsMs)!;
    return `${pad2(ld.getHours())}:${pad2(ld.getMinutes())}`;
  }
  if (tsMs >= yesterday) {
    return labels.yesterday;
  }
  const ld = toLocal(tsMs)!;
  return `${pad2(ld.getMonth() + 1)}/${pad2(ld.getDate())}`;
}
