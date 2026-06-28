/**
 * 内存级语言存储，确保 API 层能在非 React 上下文中读取当前语言。
 * LanguageContext 初始化/切换语言时调用 setLang，api/index.ts 每次请求时调用 getLang。
 */
import { defaultLocale } from '@/shared/consts/i18n';

let _lang: string = defaultLocale;

export function setLang(lang: string) {
  _lang = lang;
}

export function getLang(): string {
  return _lang;
}
