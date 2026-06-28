import { IS_ANDROID, IS_IOS, IS_WEB, PLATFORM } from '@/shared/consts/platform';
import { BLUR_CONFIG } from '@/shared/styles/app';
import { shadow } from '@/shared/utility/xstyle/shadow';

// ─── 尺寸 ───────────────────────────────────────────

export const ICON_SIZE = 23;   // Tab 图标尺寸（px）
export const PILL_W = 54;     // 选中态药丸背景宽度
export const PILL_H = 30;     // 选中态药丸背景高度
export const BAR_RADIUS = 26;  // TabBar 圆角半径
export const FLOATING_TAB_BAR_HEIGHT = 58; // 浮动 TabBar 可视高度

// ─── 毛玻璃 / 渐变 ──────────────────────────────────

export const BLUR_INTENSITY_IOS = 60;  // iOS 端模糊强度（Android 使用 BLUR_CONFIG.intensity）
export const BLUR_TINT_DARK = 'systemChromeMaterialDark' as const;  // 深色模式 BlurView tint
export const BLUR_TINT_LIGHT = 'systemChromeMaterial' as const;     // 浅色模式 BlurView tint
export const HIGHLIGHT_LOCATIONS = [0, 0.3, 0.55, 1] as const;     // 圆柱体高光渐变断点位置

// ─── 平台分层样式 ────────────────────────────────────
// iOS: 原生 blur 效果极佳，只加一层轻薄高光 + 柔和阴影
// Android: blur 较弱，需要较深的背景色补偿 + 更明显的高光
// Web: CSS backdropFilter + 半透明背景

/** Web 端毛玻璃样式（CSS backdropFilter） */
export const webBlurStyle = (isDark: boolean) => IS_WEB ? {
    backdropFilter: 'blur(24px) saturate(180%)',
    WebkitBackdropFilter: 'blur(24px) saturate(180%)',
    backgroundColor: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.55)',
} as any : {};

/** 原生端模糊背景色，Web 端返回 undefined */
export const nativeBlurBg = (isDark: boolean) => IS_WEB ? undefined : BLUR_CONFIG.background(isDark);

/** 一次性计算 TabBar 外层容器样式 + 圆柱体高光渐变色组（合并所有 isDark / 平台判断） */
export const barStyles = (insetsBottom: number, isDark: boolean) => {
    let bottomGap: number;
    switch (PLATFORM) {
        case 'web': bottomGap = 8; break;
        case 'android': bottomGap = Math.max(insetsBottom, 10) + 12; break;
        default: bottomGap = Math.max(insetsBottom, 34); break; // iOS 及其他
    }
    const barShadow = IS_IOS
        ? shadow({ color: isDark ? '#000' : 'rgba(0,0,0,0.15)', offsetY: 2, opacity: isDark ? 0.25 : 0.12, radius: 16 })
        : shadow({ color: '#000', offsetY: 4, opacity: 0.18, radius: 12 });

    const highlightColors = IS_IOS
        ? (isDark
            ? ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.02)', 'transparent', 'rgba(0,0,0,0.06)']
            : ['rgba(255,255,255,0.45)', 'rgba(255,255,255,0.08)', 'transparent', 'rgba(0,0,0,0.02)'])
        : (isDark
            ? ['rgba(255,255,255,0.14)', 'rgba(255,255,255,0.04)', 'transparent', 'rgba(0,0,0,0.12)']
            : ['rgba(255,255,255,0.6)', 'rgba(255,255,255,0.15)', 'transparent', 'rgba(0,0,0,0.05)']);

    return {
        containerStyle: {
            position: 'absolute' as const,
            bottom: bottomGap,
            left: 16, right: 16,
            height: FLOATING_TAB_BAR_HEIGHT, borderRadius: BAR_RADIUS,
            elevation: 8,
            ...barShadow,
        },
        highlightColors,
    };
};

/** Tab 页面内容底部预留：确保最后一屏不会被浮动底栏遮住 */
export const getFloatingTabBarInset = (insetsBottom: number) => {
    let bottomGap: number;
    switch (PLATFORM) {
        case 'web': bottomGap = 8; break;
        case 'android': bottomGap = Math.max(insetsBottom, 10) + 12; break;
        default: bottomGap = Math.max(insetsBottom, 34); break;
    }
    return bottomGap + FLOATING_TAB_BAR_HEIGHT;
};