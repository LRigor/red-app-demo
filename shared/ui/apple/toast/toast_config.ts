import type { ToastType } from '@/shared/ui/apple/types';

/** 各 Toast 类型对应的渐变色（start → end） */
export const TOAST_COLORS: Record<ToastType, { start: string; end: string }> = {
    success: { start: '#10B981', end: '#059669' },
    error:   { start: '#EF4444', end: '#DC2626' },
    warning: { start: '#F59E0B', end: '#D97706' },
    info:    { start: '#3B82F6', end: '#2563EB' },
};

/** 各 Toast 类型对应的图标字符 */
export const ICON_MAP: Record<ToastType, string> = {
    success: '✓',
    error: '✕',
    warning: '!',
    info: 'i',
};
