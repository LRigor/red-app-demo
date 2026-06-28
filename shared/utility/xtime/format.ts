/**
 * 通用时间格式化工具：将后端 UTC+0 时间统一转为 UTC+7 展示。
 *
 * 服务端统一返回 UTC 时间（Unix 秒/毫秒、ISO 字符串、或 GoFrame 的 "YYYY-MM-DD HH:MM:SS" 格式），
 * 客户端固定偏移 +7 小时后展示（后续可改为根据用户时区动态调整）。
 *
 * 全部展示时间的地方统一调用本模块，禁止组件内自行 new Date + getHours 等散装处理。
 */

// 固定展示时区偏移（小时），后续改为动态时再替换此值
export const OFFSET_HOURS = 7;

export const pad2 = (n: number) => String(n).padStart(2, '0');

// ─── 核心：解析 → UTC+0 Date ────────────────────────

/**
 * 将后端返回的时间值统一解析为 JS Date 对象（UTC+0）。
 * 支持：Unix 毫秒、Unix 秒、ISO 8601 字符串、GoFrame "YYYY-MM-DD HH:MM:SS"（无时区标识，视为 UTC）。
 */
export function parseUtc(raw: string | number | null | undefined): Date | null {
    if (raw == null || raw === '') return null;
    if (typeof raw === 'number') {
        const ts = raw < 1e12 ? raw * 1000 : raw;
        const d = new Date(ts);
        return isNaN(d.getTime()) ? null : d;
    }
    const str = raw.endsWith('Z') || /[+-]\d{2}:?\d{2}$/.test(raw) ? raw : raw.replace(' ', 'T') + 'Z';
    const d = new Date(str);
    return isNaN(d.getTime()) ? null : d;
}

// ─── 核心：UTC+0 → UTC+7 Date ──────────────────────

/**
 * 将后端返回的任意时间格式统一转为 UTC+7 的 Date 对象。
 * 返回的 Date 直接 .getHours()/.getDate() 等即为 UTC+7 的值。
 */
export function toLocal(raw: string | number | null | undefined): Date | null {
    const d = parseUtc(raw);
    if (!d) return null;
    const utcMs = d.getTime() + d.getTimezoneOffset() * 60_000;
    return new Date(utcMs + OFFSET_HOURS * 3_600_000);
}

// ─── 格式化方法 ──────────────────────────────────────

/** "HH:mm"（聊天气泡、红包卡片时间等） */
export function fmtHM(raw: string | number | null | undefined): string {
    const d = toLocal(raw);
    if (!d) return '';
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** "MM-DD"（图表 x 轴等） */
export function fmtDate(raw: string | number | null | undefined): string {
    const d = toLocal(raw);
    if (!d) return '';
    return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/**
 * "MM-DD HH:mm"（红包记录、道具流水等）。输入须为后端 UTC+0 时间，内部统一 +7 展示。
 *
 * ⚠️ 若字段是「UTC+7 墙钟字面值」（如三方 `third_deposit_order.deposit_time`），请改用 `fmtWallClockDatetime`，
 * 切勿用本函数，否则会在已偏移的当地时间上再 +7 造成双重偏移。
 */
export function fmtDatetime(raw: string | number | null | undefined): string {
    const d = toLocal(raw);
    if (!d) return '';
    return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/**
 * "MM-DD HH:mm"（用于后端已是 UTC+7 墙钟字面值的字段，直接按字面展示，不再 +7）。
 *
 * 适用：`third_deposit_order.deposit_time` 等存「三方 API 的 UTC+7 墙钟」的字段——
 * 这类值已是当地时间，若再走 `fmtDatetime`(+7) 会造成双重偏移。
 * 仅接受无时区的 "YYYY-MM-DD HH:MM(:SS)" 字符串，取字面值不做任何时区换算。
 */
export function fmtWallClockDatetime(raw: string | null | undefined): string {
    if (!raw) return '';
    const m = String(raw).match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
    if (!m) return '';
    return `${m[2]}-${m[3]} ${m[4]}:${m[5]}`;
}

/** "YYYY-MM-DD HH:mm:ss"（完整日期时间，如 tooltip / title 属性） */
export function fmtFull(raw: string | number | null | undefined): string {
    const d = toLocal(raw);
    if (!d) return '';
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

/**
 * 将 UTC+0 的 "HH:MM:SS" 时间字符串按 +7 偏移转为展示时间。
 * 后端数据库存储的是 UTC+0 的时分秒，前端展示需加上时区偏移。
 */
export function shiftTimeStr(utcTimeStr: string): string {
    if (!utcTimeStr) return '';
    const parts = utcTimeStr.split(':').map(Number);
    if (parts.length < 3 || parts.some(isNaN)) return utcTimeStr;

    let totalSeconds = parts[0] * 3600 + parts[1] * 60 + parts[2] + OFFSET_HOURS * 3600;
    totalSeconds = ((totalSeconds % 86400) + 86400) % 86400;

    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

/** 当前 UTC+7 自然日 YYYY-MM-DD（与后端 user_signin.signin_date 同时区） */
export function todayUtc7Date(): string {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
    const d = new Date(utcMs + OFFSET_HOURS * 3_600_000);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
