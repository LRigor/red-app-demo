import { IS_WEB } from '@/shared/consts/platform';

// Web 端使用 boxShadow/textShadow CSS 字符串（消除 RN 0.76+ 的弃用警告）
// Native 端保持原有 shadow* 属性（iOS 原生阴影效果更好）

interface ShadowParams {
    color?: string;
    offsetX?: number;
    offsetY?: number;
    opacity?: number;
    radius?: number;
}

/** 生成跨平台阴影样式，Web 端返回 boxShadow，Native 端返回传统 shadow* 属性 */
export function shadow({ color = '#000', offsetX = 0, offsetY = 2, opacity = 0.2, radius = 8 }: ShadowParams = {}): Record<string, any> {
    if (IS_WEB) {
        const rgba = colorToRgba(color, opacity);
        return { boxShadow: `${offsetX}px ${offsetY}px ${radius}px ${rgba}` };
    }
    return { shadowColor: color, shadowOffset: { width: offsetX, height: offsetY }, shadowOpacity: opacity, shadowRadius: radius };
}

interface TextShadowParams {
    color?: string;
    offsetX?: number;
    offsetY?: number;
    radius?: number;
}

/** 生成跨平台文字阴影样式，Web 端返回 textShadow CSS，Native 端返回传统 textShadow* 属性 */
export function textShadow({ color = 'rgba(0,0,0,0.5)', offsetX = 0, offsetY = 1, radius = 3 }: TextShadowParams = {}): Record<string, any> {
    if (IS_WEB) {
        return { textShadow: `${offsetX}px ${offsetY}px ${radius}px ${color}` };
    }
    return { textShadowColor: color, textShadowOffset: { width: offsetX, height: offsetY }, textShadowRadius: radius };
}

/** 将颜色 + opacity 转为 rgba 字符串（简易处理 hex 和已有 rgba） */
function colorToRgba(color: string, opacity: number): string {
    if (color.startsWith('rgba')) return color;
    if (color.startsWith('rgb(')) return color.replace('rgb(', 'rgba(').replace(')', `, ${opacity})`);
    if (color.startsWith('#')) {
        const hex = color.slice(1);
        const fullHex = hex.length === 3 ? hex.split('').map(c => c + c).join('') : hex;
        const r = parseInt(fullHex.slice(0, 2), 16);
        const g = parseInt(fullHex.slice(2, 4), 16);
        const b = parseInt(fullHex.slice(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    }
    return color;
}
