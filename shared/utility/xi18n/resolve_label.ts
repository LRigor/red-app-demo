/**
 * 从后端推送的多语言 labels 映射中取当前语言的文案。
 *
 * fallback 顺序（locale = 'zh-TW' 为例）：
 *   labels['zh-TW'] → 同语种其他变体 labels['zh-CN'] → labels.en → labels[任何非空] → title → ''
 *
 * @param labels  后端返回的多语言 map（key 用 BCP 47，如 'zh-CN' / 'zh-TW' / 'en' / 'ja' / 'id' / 'th'）
 * @param locale  当前前端 locale
 * @param title   兜底默认标题
 */
export function resolveLabel(
  labels: Record<string, string> | undefined | null,
  locale: string,
  title?: string,
): string {
  if (!labels || typeof labels !== 'object') return title ?? '';
  if (labels[locale]) return labels[locale];
  // 同语种其他变体：zh-TW 找不到时尝试 zh-CN，反之亦然
  const baseLang = locale.split('-')[0];
  for (const k of Object.keys(labels)) {
    if (k !== locale && k.split('-')[0] === baseLang && labels[k]) return labels[k];
  }
  if (labels.en) return labels.en;
  for (const v of Object.values(labels)) { if (v) return v; }
  return title ?? '';
}
