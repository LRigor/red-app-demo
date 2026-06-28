import type React from 'react';
import type { TextStyle, ViewStyle } from 'react-native';

// ═══════════════════════════════════════════════════════
// AppleButton
// ═══════════════════════════════════════════════════════

/** 按钮渐变变体 */
export type AppleButtonVariant = 'rainbow' | 'rainbow-outline';

/** AppleButton 组件 props */
export interface AppleButtonProps {
    label: string;
    onPress?: () => void;
    variant?: AppleButtonVariant;
    colors?: [string, string, ...string[]];
    /** 流动周期 ms（默认 2000） */
    duration?: number;
    /** 边框宽度（默认 2） */
    borderWidth?: number;
    height?: number;
    radius?: number;
    style?: ViewStyle;
    textStyle?: TextStyle;
    disabled?: boolean;
}

// ═══════════════════════════════════════════════════════
// AppleShimmerButton
// ═══════════════════════════════════════════════════════

/** 微光按钮变体 */
export type ShimmerVariant = 'dark' | 'light';

/** AppleShimmerButton 组件 props */
export interface AppleShimmerButtonProps {
    label: string;
    onPress?: () => void;
    /** 预设风格（默认跟随主题） */
    variant?: ShimmerVariant;
    /** 微光颜色 */
    shimmerColor?: string;
    /** 按钮背景色 */
    background?: string;
    /** 渐变背景色组（优先于 background） */
    backgroundColors?: [string, string, ...string[]];
    /** 文字颜色 */
    textColor?: string;
    /** 扫光周期 ms（默认 10000） */
    duration?: number;
    /** 扫光宽度占比（默认 0.35） */
    shimmerSpread?: number;
    /** 边框间隙 px（CSS --cut，默认 1.5） */
    borderGap?: number;
    height?: number;
    /** 圆角（默认 100 = 胶囊） */
    radius?: number;
    style?: ViewStyle;
    textStyle?: TextStyle;
    disabled?: boolean;
}

// ═══════════════════════════════════════════════════════
// AppleToast
// ═══════════════════════════════════════════════════════

/** Toast 类型（对应不同的颜色主题和图标） */
export type ToastType = 'success' | 'error' | 'warning' | 'info';

/** toast.success() / toast.error() 等简单方法的配置项 */
export interface ToastOptions {
    duration?: number; // 持续时间（ms），默认 3000
}

/** toast.notice() 的配置项，支持关闭按钮、副文本、点击跳转等 */
export interface NoticeOptions {
    type?: ToastType;       // 颜色主题，默认 'info'
    title: string;          // 主标题
    body?: string;          // 副标题 / 描述文字
    closable?: boolean;     // 显示关闭按钮（默认 true）
    duration?: number;      // 持续时间（ms），0 = 手动关闭
    onPress?: () => void;   // 点击整个 toast 的回调
    onClose?: () => void;   // 关闭按钮点击回调
}

/** 简单 Toast 队列数据 */
export interface SimpleToastItem {
    kind: 'simple';
    id: string;
    type: ToastType;
    message: string;
    duration: number;
}

/** 富通知 Toast 队列数据 */
export interface NoticeToastItem {
    kind: 'notice';
    id: string;
    type: ToastType;
    title: string;
    body?: string;
    closable: boolean;
    duration: number;
    onPress?: () => void;
    onClose?: () => void;
}

/** Toast 队列项（简单 | 富通知） */
export type ToastItem = SimpleToastItem | NoticeToastItem;

/** useAppleToast() 返回的 API */
export interface AppleToastAPI {
    success: (message: string, options?: ToastOptions) => void;
    error: (message: string, options?: ToastOptions) => void;
    warning: (message: string, options?: ToastOptions) => void;
    info: (message: string, options?: ToastOptions) => void;
    /** 富通知：支持关闭按钮、副文本、点击跳转 */
    notice: (options: NoticeOptions) => void;
}

// ═══════════════════════════════════════════════════════
// AppleModal
// ═══════════════════════════════════════════════════════

/** 弹框按钮风格 */
export type ButtonStyle = 'default' | 'cancel' | 'destructive';

/** 弹框按钮配置 */
export interface ModalButton {
    text: string;
    style?: ButtonStyle;   // default = 蓝色文字, cancel = 加粗, destructive = 红色
    onPress?: () => void;
}

/** modal.show() 的配置 */
export interface ShowOptions {
    title?: string;
    body?: string;
    /** 自定义内容渲染（传入 dismiss 函数用于关闭弹框） */
    content?: (dismiss: () => void) => React.ReactNode;
    buttons?: ModalButton[];
    /** 点击背景遮罩是否关闭（默认 true） */
    backdropClose?: boolean;
}

/** modal.confirm() 快捷方式 */
export interface ConfirmOptions {
    title: string;
    body?: string;
    confirmText?: string;
    cancelText?: string;
    confirmStyle?: ButtonStyle;
    onConfirm?: () => void;
    onCancel?: () => void;
}

/** useAppleModal() 返回的 API */
export interface AppleModalAPI {
    show: (options: ShowOptions) => void;
    confirm: (options: ConfirmOptions) => void;
    dismiss: () => void;
}

/** ModalOverlay 内部组件的 props */
export interface OverlayProps {
    config: ShowOptions;
    /** useAnimatedStyle 返回值（Reanimated DefaultStyle 与 ViewStyle 存在已知类型不兼容，此处用 any 规避） */
    backdropStyle: any;
    cardStyle: any;
    onBackdropPress: () => void;
    onButtonPress: (btn: ModalButton) => void;
    dismiss: () => void;
}

/** ModalButtons 内部组件的 props */
export interface ModalButtonsProps {
    buttons: ModalButton[];
    onPress: (btn: ModalButton) => void;
    dividerColor: string;
    defaultColor: string;
    destructiveColor: string;
}
