import type { useLanguage } from '@/shared/hooks/use_language';

import { fmtDate, parseUtc } from './format';

type Translations = ReturnType<typeof useLanguage>['t'];

/**
 * 将时间字符串转为相对时间文案（如"3分钟前"/"34天前"），走 i18n 多语言。
 * 超过 1 年显示 MM-DD 格式日期（走 toLocal UTC+7），其余全部用相对时间。
 * @param dateStr 时间字符串（ISO 8601 或 MySQL datetime 格式）
 * @param t 国际化翻译对象（需包含 messages.justNow / minutesAgo / hoursAgo / daysAgo）
 */
export function relativeTime(dateStr: string | undefined, t: Translations): string {
  if (!dateStr) return '';
  const parsed = parseUtc(dateStr);
  if (!parsed) return dateStr;
  const diff = Date.now() - parsed.getTime();
  if (diff < 0) return t.messages.justNow;
  const min = Math.floor(diff / 60000);
  if (min < 1) return t.messages.justNow;
  if (min < 60) return t.messages.minutesAgo.replace('{n}', String(min));
  const hr = Math.floor(min / 60);
  if (hr < 24) return t.messages.hoursAgo.replace('{n}', String(hr));
  const day = Math.floor(hr / 24);
  if (day < 365) return t.messages.daysAgo.replace('{n}', String(day));
  return fmtDate(dateStr);
}
