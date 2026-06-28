/** Hero 卡片渐变色组（随 accent 主题变化） */
export type HeroGradientStops = readonly [string, string, string];

function normalizeHex(color: string): string | null {
    const trimmed = color.trim();
    const short = trimmed.match(/^#?([0-9a-fA-F]{3})$/);
    if (short) {
        const [r, g, b] = short[1].split('');
        return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
    }
    const full = trimmed.match(/^#?([0-9a-fA-F]{6})$/);
    return full ? `#${full[1].toUpperCase()}` : null;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
    const n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r: number, g: number, b: number): string {
    const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
    return `#${[clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/** amount: 负值向黑色加深，正值向白色提亮 */
export function shadeHex(hex: string, amount: number): string {
    const { r, g, b } = hexToRgb(hex);
    if (amount >= 0) {
        return rgbToHex(
            r + (255 - r) * amount,
            g + (255 - g) * amount,
            b + (255 - b) * amount,
        );
    }
    const factor = 1 + amount;
    return rgbToHex(r * factor, g * factor, b * factor);
}

/**
 * 由当前 accent 主色生成 Hero 渐变（3 色阶）。
 * fallback 通常为 accent 主题 preview 色（#RRGGBB）。
 */
export function buildAccentHeroGradient(
    primary: string,
    isDark: boolean,
    fallback?: string,
): HeroGradientStops {
    const base = normalizeHex(primary) ?? (fallback ? normalizeHex(fallback) : null);
    if (!base) {
        return [primary, primary, primary];
    }
    if (isDark) {
        return [shadeHex(base, -0.52), shadeHex(base, -0.18), base] as const;
    }
    return [shadeHex(base, 0.22), base, shadeHex(base, -0.22)] as const;
}

/** 汇总卡时间段 Tab 选中态文字色（白底 pill 上需足够对比度） */
export function resolveHeroTabActiveColor(gradient: HeroGradientStops): string {
    return gradient[2];
}
