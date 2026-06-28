/**
 * 按 URL 文件后缀判断媒体类型：
 * - `.mp4 / .m3u8 / .webm / .mov / .m4v` → 'video'
 * - `.jpg / .jpeg / .png / .webp / .gif / .avif` → 'image'
 * - 未知后缀（含无后缀的 CDN 短链）→ 'video'（与默认兜底常量保持一致）
 *
 * 用于「绑定引导」教学媒体在前端的渲染分流：后台只下发一个 URL，
 * 前端根据后缀决定走 `expo-av Video` 还是 RN `Image`。
 */

/** 媒体类型枚举 */
export type MediaKind = 'video' | 'image';

const VIDEO_EXT = /\.(mp4|m3u8|webm|mov|m4v)(\?|#|$)/i;
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)(\?|#|$)/i;

/**
 * 解析媒体 URL 的类型。
 * @param url 媒体 URL；为空时按 'video' 兜底
 */
export function parseMediaKind(url: string | null | undefined): MediaKind {
    if (!url) return 'video';
    if (IMAGE_EXT.test(url)) return 'image';
    if (VIDEO_EXT.test(url)) return 'video';
    return 'video';
}
