// Hermes 引擎不支持 DOMException，部分 fetch 库（如 @scirexs/fetchy）内部依赖它
// 用继承 Error 的简易实现替代
if (typeof globalThis.DOMException === 'undefined') {
  (globalThis as any).DOMException = class DOMException extends Error {
    constructor(message?: string, name?: string) {
      super(message);
      this.name = name || 'Error';
    }
  };
}

// Hermes 引擎不支持 URL.parse（较新的静态方法），@scirexs/fetchy 内部依赖它
// 用 new URL + try/catch 模拟，解析失败返回 null
if (typeof URL !== 'undefined' && typeof URL.parse !== 'function') {
  (URL as any).parse = function (url: string, base?: string | URL): URL | null {
    try { return new URL(url, base); } catch { return null; }
  };
}

// Hermes 引擎不支持 AbortSignal.timeout（较新的静态方法），@scirexs/fetchy 超时功能依赖它
// 用 setTimeout + AbortController 模拟
if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout !== 'function') {
  (AbortSignal as any).timeout = function (ms: number): AbortSignal {
    const controller = new AbortController();
    setTimeout(() => controller.abort(new DOMException('TimeoutError', 'TimeoutError')), ms);
    return controller.signal;
  };
}

function isFontObserverTimeout(payload: unknown): string | null {
  const msg =
    typeof payload === 'string'
      ? payload
      : (payload && typeof payload === 'object' && 'message' in payload)
        ? String((payload as { message?: unknown }).message ?? '')
        : String(payload ?? '');
  const stack =
    payload && typeof payload === 'object' && 'stack' in payload
      ? String((payload as { stack?: unknown }).stack ?? '')
      : '';
  const combined = `${msg}\n${stack}`;
  if (!/timeout exceeded/i.test(combined)) return null;
  if (!/fontfaceobserver|expo-font/i.test(combined)) return null;
  return msg || 'Font observer timeout exceeded';
}

// Web 端 @expo/vector-icons 会在 componentDidMount 调用 Font.loadAsync → fontfaceobserver
// fontfaceobserver 在 6s 内通过轮询 canvas 探测字体是否加载，开发环境常因慢网络/字体未命中超时
// 超时本身是无害的（CSS @font-face 已注入，字体最终会加载），但有时会以 rejection / error 两种形式冒泡
// 这里全局拦截该类错误，仅打印 warning，不打扰开发体验
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
    const msg = isFontObserverTimeout(event.reason);
    if (!msg) return;
    event.preventDefault();
    console.warn('[Font] observer timeout (non-fatal):', msg);
  });

  window.addEventListener('error', (event: ErrorEvent) => {
    const msg = isFontObserverTimeout(event.error ?? event.message);
    if (!msg) return;
    event.preventDefault();
    console.warn('[Font] observer timeout (non-fatal):', msg);
  }, true);
}

// Node.js SSR environments may not provide usable localStorage.
// 提供一个内存 fallback 避免 SSR 崩溃
if (typeof global !== 'undefined' && typeof window === 'undefined') {
  try {
    // 验证 localStorage 是否真正可用
    if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') {
      throw new Error('not available');
    }
    localStorage.getItem('__test__');
  } catch {
    const store = new Map<string, string>();
    (global as any).localStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, String(value)),
      removeItem: (key: string) => store.delete(key),
      clear: () => store.clear(),
      get length() { return store.size; },
      key: (index: number) => [...store.keys()][index] ?? null,
    };
  }
}
