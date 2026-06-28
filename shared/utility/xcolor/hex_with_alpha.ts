/**
 * 将 #RRGGBB 与透明度拼成 8 位 hex（React Native / CSS 均可用）
 * @param hex 形如 #RRGGBB
 * @param alpha01 不透明度 0~1
 */
export function hexWithAlpha(hex: string, alpha01: number): string {
  const t = hex.trim();
  if (t.length !== 7 || !t.startsWith('#')) return t;
  const a = Math.round(Math.min(1, Math.max(0, alpha01)) * 255);
  return `${t}${a.toString(16).padStart(2, '0')}`;
}
