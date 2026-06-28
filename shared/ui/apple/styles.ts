/**
 * Apple 风格 UI 组件的样式常量与动态样式函数。
 * 服务于 components/ui/apple_button、apple_shimmer_button、apple_modal、apple_toast。
 */
import { StyleSheet } from 'react-native'; // hairlineWidth / absoluteFillObject 等静态工具

import type { TextStyle, ViewStyle } from 'react-native';

import { IS_WEB } from '@/shared/consts/platform';
import { shadow } from '@/shared/utility/xstyle/shadow';

// ═══════════════════════════════════════════════════════
// AppleButton
// ═══════════════════════════════════════════════════════

/** 渐变条半宽（LinearGradient 第三方组件只接受 style） */
export const GRADIENT_HALF: ViewStyle = { width: '50%', height: '100%' };

/** 按钮光晕容器（阴影 + 动态圆角，disabled 时关闭阴影避免黑斑） */
export const buttonGlowStyle = (radius: number, disabled?: boolean): ViewStyle => ({
    ...shadow({ offsetY: 2, opacity: disabled ? 0 : 0.2, radius: disabled ? 0 : 4 }) as any,
    ...(!IS_WEB ? { elevation: disabled ? 0 : 4 } : {}),
    borderRadius: radius,
});

/** 按钮 Pressable 容器（高度、圆角、禁用态） */
export const buttonPressableStyle = (height: number, radius: number, disabled?: boolean): ViewStyle => ({
    height,
    borderRadius: radius,
    opacity: disabled ? 0.5 : 1,
});

/** 渐变动画层宽度（2 倍按钮宽实现首尾无缝） */
export const buttonGradientWidth = (btnWidth: number): ViewStyle => ({ width: btnWidth * 2 });

/** 按钮内容区（边框间距 + 圆角 + 背景色） */
export const buttonInnerStyle = (borderWidth: number, innerRadius: number, bg: string): ViewStyle => ({
    top: borderWidth,
    left: borderWidth,
    right: borderWidth,
    bottom: borderWidth,
    borderRadius: innerRadius,
    backgroundColor: bg,
});

// ═══════════════════════════════════════════════════════
// AppleShimmerButton
// ═══════════════════════════════════════════════════════

/** 光斑基础阴影（高发光效果） */
export const SHIMMER_SPOT_BASE: ViewStyle = {
    position: 'absolute',
    ...(!IS_WEB ? {
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 18,
        elevation: 10,
    } : {}),
};

/** 光斑尺寸与发光色 */
export const shimmerSpotSize = (w: number, h: number, color: string): ViewStyle => ({
    width: w,
    height: h,
    borderRadius: w / 2,
    ...(IS_WEB ? { boxShadow: `0px 0px 18px ${color}` } : { shadowColor: color }),
});

/** ShimmerButton 外框（高度、圆角、边框、背景、禁用态） */
export const shimmerPressableStyle = (
    height: number, radius: number, borderColor: string,
    bg: string, hasGradientBg: boolean, disabled?: boolean,
): ViewStyle => ({
    height,
    borderRadius: radius,
    borderWidth: 1,
    borderColor,
    backgroundColor: hasGradientBg ? 'transparent' : bg,
    opacity: disabled ? 0.5 : 1,
});

/** 背板（留出 borderGap 边框间隙） */
export const shimmerBackdropStyle = (gap: number, innerRadius: number, bg?: string): ViewStyle => ({
    top: gap,
    left: gap,
    right: gap,
    bottom: gap,
    borderRadius: innerRadius,
    ...(bg ? { backgroundColor: bg } : {}),
});

/** 光斑内部渐变圆角（LinearGradient 第三方组件只接受 style） */
export const shimmerSpotGradientRadius = (h: number): ViewStyle => ({ borderRadius: h / 2 });

/** 高光叠加层圆角（LinearGradient 第三方组件只接受 style） */
export const shimmerHighlightRadius = (radius: number): ViewStyle => ({ borderRadius: radius });

// ═══════════════════════════════════════════════════════
// AppleModal
// ═══════════════════════════════════════════════════════

/** 弹框圆角 */
export const MODAL_RADIUS = 14;
/** 弹框最大宽度 */
export const MODAL_MAX_W = 300;
/** 入场动画时长（ms） */
export const MODAL_ANIM_IN = 250;
/** 出场动画时长（ms） */
export const MODAL_ANIM_OUT = 200;

/** 遮罩层 */
export const MODAL_BACKDROP: ViewStyle = {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
};

/** 弹框卡片（带背景色） */
export const modalCardStyle = (cardBg: string): ViewStyle => ({
    width: MODAL_MAX_W,
    maxWidth: '85%' as any,
    borderRadius: MODAL_RADIUS,
    overflow: 'hidden',
    backgroundColor: cardBg,
    ...shadow({ color: '#000', offsetY: 10, opacity: 0.25, radius: 30 }) as any,
    elevation: 20,
});

/** 按钮行顶部分割线 */
export const modalBtnRowBorder = (dividerColor: string): ViewStyle => ({
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: dividerColor,
});

/** 按钮间垂直分割线 */
export const modalBtnDividerV = (color: string): ViewStyle => ({
    width: StyleSheet.hairlineWidth,
    backgroundColor: color,
});

/** 按钮间水平分割线 */
export const modalBtnDividerH = (color: string): ViewStyle => ({
    height: StyleSheet.hairlineWidth,
    backgroundColor: color,
});

/** 按钮文字样式（根据 ButtonStyle 类型） */
export const modalBtnTextStyle = (
    btnStyle: 'default' | 'cancel' | 'destructive' | undefined,
    defaultColor: string,
    destructiveColor: string,
): TextStyle => {
    switch (btnStyle) {
        case 'cancel': return { color: defaultColor, fontWeight: '600' };
        case 'destructive': return { color: destructiveColor, fontWeight: '400' };
        default: return { color: defaultColor, fontWeight: '400' };
    }
};

// ═══════════════════════════════════════════════════════
// AppleToast
// ═══════════════════════════════════════════════════════

/** Toast 圆角 */
export const TOAST_RADIUS = 16;
/** 图标尺寸 */
export const TOAST_ICON_SIZE = 32;
/** 简单 Toast 高度 */
export const SIMPLE_H = 56;
/** 富通知最小高度（有 body 时自适应） */
export const NOTICE_MIN_H = 72;
/** 进度条高度 */
export const PROGRESS_H = 3;
/** Toast 间距 */
export const TOAST_GAP = 8;
/** 最大同时显示数量 */
export const MAX_TOASTS = 5;
/** 默认持续时间（ms） */
export const DEFAULT_DURATION = 3000;

/** Toast 卡片阴影（简单 / 富通知共用） */
export const TOAST_CARD_SHADOW: ViewStyle = {
    borderRadius: TOAST_RADIUS,
    overflow: 'hidden',
    ...shadow({ color: '#000', offsetY: 6, opacity: 0.3, radius: 16 }) as any,
    elevation: 10,
};

/** 简单 Toast 卡片（固定高度） */
export const simpleToastStyle = (width: number): ViewStyle => ({
    ...TOAST_CARD_SHADOW,
    width,
    height: SIMPLE_H,
});

/** 富通知 Toast 卡片（最小高度，内容自适应） */
export const noticeToastStyle = (width: number): ViewStyle => ({
    ...TOAST_CARD_SHADOW,
    minHeight: NOTICE_MIN_H,
    width,
});

/** 进度条轨道 */
export const PROGRESS_TRACK: ViewStyle = {
    position: 'absolute',
    bottom: 0,
    left: TOAST_RADIUS,
    right: TOAST_RADIUS,
    height: PROGRESS_H,
};

/** 进度条填充 */
export const PROGRESS_BAR: ViewStyle = {
    height: PROGRESS_H,
    borderRadius: PROGRESS_H / 2,
    backgroundColor: 'rgba(255,255,255,0.4)',
};

/** 图标圆圈 */
export const TOAST_ICON_CIRCLE: ViewStyle = {
    width: TOAST_ICON_SIZE,
    height: TOAST_ICON_SIZE,
    borderRadius: TOAST_ICON_SIZE / 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
};

/** 关闭按钮 */
export const NOTICE_CLOSE_BTN: ViewStyle = {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
};
