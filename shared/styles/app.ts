import type { ExperimentalBlurMethod } from 'expo-blur'; // BlurView 的模糊算法类型

import { IS_ANDROID, IS_WEB } from '@/shared/consts/platform';

/**
 * 毛玻璃效果的平台适配配置。
 * iOS：原生 BlurView 效果极佳，直接使用。
 * Android：dimezisBlurView 会捕获底层视图为 bitmap，与 Image 的 hardware bitmap 冲突崩溃，
 *          因此禁用原生模糊，改用高不透明度背景 + LinearGradient 高光层模拟毛玻璃质感。
 * Web：CSS backdropFilter，不依赖原生模糊。
 */
export const BLUR_CONFIG = {
    /** 模糊强度（仅对原生端有效，Web 端忽略） */
    intensity: IS_ANDROID ? 100 : 80,
    /** Android 禁用 dimezisBlurView 避免 hardware bitmap 崩溃；iOS/Web 用默认值 */
    blurMethod: 'none' as ExperimentalBlurMethod,
    /** 模糊缩减因子，值越小模糊越强 */
    blurReductionFactor: IS_ANDROID ? 1 : 4,
    /** 半透明兜底背景色 */
    background: (isDark: boolean): string | undefined => {
        if (IS_WEB) {
            return isDark ? 'rgba(0,0,0,0.92)' : 'rgba(242,242,247,0.92)';
        }
        if (IS_ANDROID) {
            return isDark ? 'rgba(18,18,18,0.88)' : 'rgba(242,242,247,0.88)';
        }
        return undefined;
    },
} as const;
