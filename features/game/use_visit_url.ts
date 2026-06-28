import { useMemo } from 'react';

import { resolveVisitPlatformUrl } from './resolve_visit_url';

/**
 * 根据 platformUrl + guideLink 解析「访问平台」最终外链。
 *
 * v7（doc/多平台广告URL方案.md）：后端已直接把 `platform.url` 覆盖为最终落地页
 * （广告归因 + 矩阵命中 + query_params 合并），前端只需选 platformUrl / guideLink。
 */
export function useVisitUrl(input: {
    platformUrl?: string | null;
    guideLink?: string | null;
}): string | null {
    const { platformUrl, guideLink } = input;
    return useMemo(
        () => resolveVisitPlatformUrl({ platformUrl, guideLink }),
        [platformUrl, guideLink],
    );
}
