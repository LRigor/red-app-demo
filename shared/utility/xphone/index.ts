/**
 * formatPhone — 展示用：在区号与号码本体之间加空格
 *
 * 先去除输入中的非数字字符（保留开头的 +），再用正则分离区号与号码。
 * 处理示例：
 *   "+6282154897580"  → "+62 82154897580"
 *   "+6282 154897580" → "+62 82154897580"
 *   "82154897580"     → "82154897580"      // 无区号则原样返回
 */
export function formatPhone(phone: string): string {
    const cleaned = phone.replace(/(?!^\+)\D/g, '');
    const m = cleaned.match(/^(\+\d{1,4})(\d+)$/);
    return m ? `${m[1]} ${m[2]}` : phone;
}

/**
 * sanitizePhoneInput — 输入框实时清洗，确保最终拼上区号后不会出现双前缀
 *
 * UI 上区号已单独展示（如 "+62"），用户只需输入号码本体，但部分用户会额外敲入区号。
 * 此函数在 onChangeText 时调用，把用户输入归一化为「不含区号、不含非数字」的纯数字串。
 *
 * 处理示例（prefix="+62"）：
 *   "+6281234"   → "81234"   // 用户粘贴了完整号码
 *   "6281234"    → "81234"   // 用户输入了不带 + 的区号
 *   "081234"     → "81234"   // 印尼本地 0 开头写法
 *   "081-234"    → "81234"   // 带横杠
 *   "81234"      → "81234"   // 正常输入，不变
 */
export function sanitizePhoneInput(raw: string, prefix: string): string {
    // 只保留数字
    let digits = raw.replace(/\D/g, '');
    // 去掉 prefix 里的 + 得到纯区号数字，如 "+62" → "62"
    const code = prefix.replace(/^\+/, '');
    // 用户输入了区号前缀 → 去掉
    if (code && digits.startsWith(code)) digits = digits.slice(code.length);
    // 印尼本地 0 开头写法 → 去掉
    if (digits.startsWith('0')) digits = digits.slice(1);
    return digits;
}
