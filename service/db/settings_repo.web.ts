/**
 * settings_repo — localStorage KV 设置存储（Web 端）
 *
 * Web 端无 SQLite，使用 localStorage 作为 KV 存储。
 * 与 Native 端保持相同的 API 签名和 EventEmitter 响应式机制。
 */
import { useSyncExternalStore } from 'react';

const WEB_PREFIX = 'settings:';

// ── EventEmitter ──

const _listeners = new Map<string, Set<() => void>>();

function subscribe(key: string, cb: () => void): () => void {
  if (!_listeners.has(key)) _listeners.set(key, new Set());
  _listeners.get(key)!.add(cb);
  return () => { _listeners.get(key)?.delete(cb); };
}

function notify(key: string): void {
  _listeners.get(key)?.forEach((cb) => cb());
}

function notifyAll(): void {
  for (const cbs of _listeners.values()) cbs.forEach((cb) => cb());
}

// ── localStorage 工具 ──

function tryLS(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch {}
  return null;
}

// ── 同步读写 ──

export function getSetting(key: string): string | null {
  const ls = tryLS();
  if (!ls) return null;
  try {
    return ls.getItem(WEB_PREFIX + key);
  } catch {
    return null;
  }
}

export function getSettingBool(key: string, def = false): boolean {
  const v = getSetting(key);
  return v !== null ? v === 'true' : def;
}

export function setSetting(key: string, value: string): void {
  const ls = tryLS();
  if (!ls) return;
  try { ls.setItem(WEB_PREFIX + key, value); } catch {}
  notify(key);
}

export function setSettingBool(key: string, value: boolean): void {
  setSetting(key, String(value));
}

export function removeSetting(key: string): void {
  const ls = tryLS();
  if (!ls) return;
  try { ls.removeItem(WEB_PREFIX + key); } catch {}
  notify(key);
}

/** 清除所有设置 */
export function clearAllSettings(): void {
  const ls = tryLS();
  if (!ls) return;
  try {
    Object.keys(ls)
      .filter((k) => k.startsWith(WEB_PREFIX))
      .forEach((k) => ls.removeItem(k));
  } catch {}
  notifyAll();
}

/** 仅清除指定 key 集合 */
export function clearUserSettings(userKeys: string[]): void {
  const ls = tryLS();
  if (!ls) return;
  for (const key of userKeys) {
    try { ls.removeItem(WEB_PREFIX + key); } catch {}
  }
  userKeys.forEach(notify);
}

/** 批量写入（用于数据迁移） */
export function batchSetSettings(entries: [string, string][]): void {
  const ls = tryLS();
  if (!ls) return;
  for (const [key, value] of entries) {
    try { ls.setItem(WEB_PREFIX + key, value); } catch {}
  }
}

// ── React 响应式 Hook ──

export function useSetting(key: string, defaultValue = ''): string {
  return useSyncExternalStore(
    (cb) => subscribe(key, cb),
    () => getSetting(key) ?? defaultValue,
    () => defaultValue,
  );
}

export function useSettingBool(key: string, defaultValue = false): boolean {
  return useSyncExternalStore(
    (cb) => subscribe(key, cb),
    () => getSettingBool(key, defaultValue),
    () => defaultValue,
  );
}
