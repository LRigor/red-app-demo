import { resolveBackendAssetUrl } from '@/shared/utility/xasset/resolve_backend_asset_url';

/** 判断是否为可展示的图片路径（完整 URL 或 /file 相对路径，排除纯 emoji） */
export function isImageIcon(icon: string): boolean {
    if (!icon) return false;
    return icon.startsWith('http://') || icon.startsWith('https://') || icon.startsWith('/');
}

/** 将相对路径补全为完整 URL */
export function resolveIconUrl(icon: string): string {
    return resolveBackendAssetUrl(icon, 'ICON');
}
