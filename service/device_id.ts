import * as Application from 'expo-application';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { IS_WEB } from '@/shared/consts/platform';
import { STORAGE_KEY_DEVICE_ID } from '@/shared/consts/storage_keys';

/** 安全生成 UUID v4：优先 expo-crypto，非安全上下文(HTTP+局域网)回退到 getRandomValues */
function safeRandomUUID(): string {
  try { return Crypto.randomUUID(); } catch { /* 非安全上下文 randomUUID 不可用 */ }
  const bytes = new Uint8Array(16);
  (globalThis.crypto ?? (globalThis as any).msCrypto).getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

let cachedDeviceId: string | null = null;
// 并发保护：多处同时调用时共享同一个 Promise，避免生成多个不同的 ID
let _pending: Promise<string> | null = null;

// ─── Web 多层存储工具 ────────────────────────────────────────────────────────

/** Cookie 读取 */
function getCookie(key: string): string | null {
  try {
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${key}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : null;
  } catch { return null; }
}

/** Cookie 写入（1 年有效期） */
function setCookie(key: string, value: string): void {
  try {
    const expires = new Date();
    expires.setFullYear(expires.getFullYear() + 1);
    document.cookie = `${key}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; SameSite=Strict; path=/`;
  } catch { /* ignore */ }
}

/** IndexedDB 读取 */
function getFromIDB(key: string): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open('_app_kv', 1);
      req.onupgradeneeded = (e) => {
        (e.target as IDBOpenDBRequest).result.createObjectStore('kv');
      };
      req.onsuccess = (e) => {
        try {
          const db = (e.target as IDBOpenDBRequest).result;
          const get = db.transaction('kv', 'readonly').objectStore('kv').get(key);
          get.onsuccess = () => resolve((get.result as string) ?? null);
          get.onerror = () => resolve(null);
        } catch { resolve(null); }
      };
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}

/** IndexedDB 写入 */
function setToIDB(key: string, value: string): Promise<void> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open('_app_kv', 1);
      req.onupgradeneeded = (e) => {
        (e.target as IDBOpenDBRequest).result.createObjectStore('kv');
      };
      req.onsuccess = (e) => {
        try {
          const db = (e.target as IDBOpenDBRequest).result;
          const tx = db.transaction('kv', 'readwrite');
          tx.objectStore('kv').put(value, key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch { resolve(); }
      };
      req.onerror = () => resolve();
    } catch { resolve(); }
  });
}

/**
 * Web 端多层读取：localStorage → Cookie → IndexedDB
 * 只要有一处有值就复用，并同步写入其余两处
 */
async function getWebDeviceId(key: string): Promise<string> {
  const fromLS = globalThis.localStorage?.getItem(key) ?? null;
  const fromCookie = getCookie(key);
  const fromIDB = await getFromIDB(key);

  // 取第一个非空值
  const existing = fromLS ?? fromCookie ?? fromIDB;

  if (existing) {
    // 补全缺失的存储层
    if (!fromLS)     globalThis.localStorage?.setItem(key, existing);
    if (!fromCookie) setCookie(key, existing);
    if (!fromIDB)    setToIDB(key, existing); // 异步，不阻塞
    return existing;
  }

  // 三层都没有 → 生成新 UUID 并写入全部
  const newId = safeRandomUUID();
  globalThis.localStorage?.setItem(key, newId);
  setCookie(key, newId);
  setToIDB(key, newId); // 异步，不阻塞
  return newId;
}

// ─── 主函数 ────────────────────────────────────────────────────────────────

/**
 * 获取设备唯一标识，重装 App 后返回相同 ID。
 *
 * Android: Settings.Secure.ANDROID_ID（重装不变，恢复出厂才变）
 * iOS:     IDFV（不需要 ATT 权限）
 * Web:     localStorage + Cookie + IndexedDB 三层 UUID（清一层仍可恢复）
 * 兜底:    SecureStore UUID → 纯随机 UUID
 */
export async function getDeviceId(): Promise<string> {
  if (cachedDeviceId) return cachedDeviceId;
  if (_pending) return _pending;

  _pending = (async (): Promise<string> => {
    let id: string | null = null;

    try {
      if (IS_WEB) {
        id = await getWebDeviceId(STORAGE_KEY_DEVICE_ID);
      } else if (Platform.OS === 'android') {
        id = Application.getAndroidId() || null;
      } else if (Platform.OS === 'ios') {
        id = await Application.getIosIdForVendorAsync();
      }
    } catch { /* 获取失败，走兜底 */ }

    // 兜底：硬件 ID 不可用时用 SecureStore UUID
    if (!id) {
      try { id = await SecureStore.getItemAsync(STORAGE_KEY_DEVICE_ID); } catch { /* ignore */ }
    }
    if (!id) {
      id = safeRandomUUID();
      try { await SecureStore.setItemAsync(STORAGE_KEY_DEVICE_ID, id); } catch { /* ignore */ }
    }

    cachedDeviceId = id;
    return id;
  })().finally(() => { _pending = null; });

  return _pending;
}
