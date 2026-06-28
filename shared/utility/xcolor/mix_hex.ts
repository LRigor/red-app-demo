/** 解析 #RRGGBB */
function parseHex6(hex: string): { r: number; g: number; b: number } | null {
  const t = hex.trim();
  if (t.length !== 7 || !t.startsWith('#')) return null;
  const r = parseInt(t.slice(1, 3), 16);
  const g = parseInt(t.slice(3, 5), 16);
  const b = parseInt(t.slice(5, 7), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return null;
  return { r, g, b };
}

function toHex2(n: number): string {
  return Math.min(255, Math.max(0, n)).toString(16).padStart(2, '0');
}

/**
 * 两个 #RRGGBB 线性混合：ratioTowardB 越大越接近 b（0=全 a，1=全 b）
 * 用于标题色向主题灰边色靠拢，得到偏灰的浅底
 */
export function mixHex(a: string, b: string, ratioTowardB: number): string {
  const pa = parseHex6(a);
  const pb = parseHex6(b);
  if (!pa || !pb) return a;
  const t = Math.min(1, Math.max(0, ratioTowardB));
  const r = Math.round(pa.r * (1 - t) + pb.r * t);
  const g = Math.round(pa.g * (1 - t) + pb.g * t);
  const bl = Math.round(pa.b * (1 - t) + pb.b * t);
  return `#${toHex2(r)}${toHex2(g)}${toHex2(bl)}`;
}
