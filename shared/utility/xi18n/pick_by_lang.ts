/**
 * 在"中文 + 英文"两个字段之间按当前 locale 选取。
 *
 * 适用于本地 mock 数据或后端字段只提供 `xxx / xxxEn` 两份时的场景：
 * - locale 为 zh-CN / zh-TW → 返回中文
 * - 其他语言（en / id / ja / th 等） → 返回英文
 * - 选中的值为空时回退到另一份非空值
 *
 * 完整多语言（zh-CN / zh-TW / en / id / ja / th）请使用 `resolveLabel`。
 */
export function pickByLang<T>(locale: string, zhValue: T, enValue: T): T {
    const isZh = locale === 'zh-CN' || locale === 'zh-TW';
    const primary = isZh ? zhValue : enValue;
    if (primary != null && primary !== '') return primary;
    return (isZh ? enValue : zhValue) ?? primary;
}
