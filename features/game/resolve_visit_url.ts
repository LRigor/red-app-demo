/** 无协议前缀时补 https://，与其它外链逻辑一致 */
function normalizeExternalUrl(raw: string): string {
    const t = raw.trim();
    if (!t) return "";
    return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

/**
 * resolveVisitPlatformUrl 入参（v7）。
 *
 * v7（doc/多平台广告URL方案.md）：后端 GetPlatformDetail / ListPlatforms 已把
 * `platform.url` 直接覆盖为「用户实际跳转链接」（含广告矩阵命中 + query_params 合并），
 * 前端无需再做归因 / 设备类型判断 —— 直接用 platformUrl 即可。
 */
export type ResolveVisitPlatformUrlInput = {
    /** 平台 URL（已被后端按归因覆盖为最终落地页） */
    platformUrl?: string | null;
    /** 频道 config.guide.link；优先级高于 platformUrl */
    guideLink?: string | null;
};

/**
 * 解析「访问平台」最终外链（v7）。
 *
 * 规则：
 *   1. guideLink 有值 → 用 guideLink（频道运营定向引导）
 *   2. 否则 → 用 platformUrl（后端按归因已计算好）
 *   3. 都没有 → null
 */
export function resolveVisitPlatformUrl(
    input: ResolveVisitPlatformUrlInput,
): string | null {
    const gl = input.guideLink?.trim();
    if (gl) return normalizeExternalUrl(gl);
    const pu = input.platformUrl?.trim();
    if (pu) return normalizeExternalUrl(pu);
    return null;
}
