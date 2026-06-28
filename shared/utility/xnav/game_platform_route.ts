/**
 * 从当前 URL pathname 解析 `/game/:ns`。
 * 与 `openGame(ns)` 一致：从频道等进入时以路径中的 ns 为准，避免仅依赖 query 时与路由不同步。
 */
export function parseNsFromGamePathname(pathname: string | null | undefined): number | null {
    if (!pathname) return null;
    const m = pathname.match(/\/game\/(\d+)/);
    if (!m) return null;
    const n = Number(m[1]);
    return Number.isFinite(n) && n > 0 ? n : null;
}
