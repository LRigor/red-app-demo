/**
 * settings_repo — SQLite KV 设置存储
 *
 * Native 端：读写 SQLite settings 表，无内存缓存。
 * Web 端：SQLite 不可用，自动降级到 localStorage。
 * 通过 EventEmitter + useSyncExternalStore 实现 React 响应式。
 */
import { useSyncExternalStore } from 'react';

import { isDbAvailable, getDbSync } from './index';

// ── EventEmitter：key 粒度的订阅/通知 ──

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

// ── Web 端 localStorage 降级（SQLite 不可用时） ──

function lsGet(key: string): string | null {
  try { return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null; } catch { return null; }
}
function lsSet(key: string, value: string): void {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(key, value); } catch { /* ignore */ }
}
function lsRemove(key: string): void {
  try { if (typeof localStorage !== 'undefined') localStorage.removeItem(key); } catch { /* ignore */ }
}
function lsClear(): void {
  try { if (typeof localStorage !== 'undefined') localStorage.clear(); } catch { /* ignore */ }
}

// ── 同步读写 ──

export function getSetting(key: string): string | null {
  if (!isDbAvailable()) return lsGet(key);
  const db = getDbSync();
  if (!db) return null;
  const row = db.getFirstSync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key]);
  return row?.value ?? null;
}

export function getSettingBool(key: string, def = false): boolean {
  const v = getSetting(key);
  return v !== null ? v === 'true' : def;
}

export function setSetting(key: string, value: string): void {
  if (!isDbAvailable()) { lsSet(key, value); notify(key); return; }
  const db = getDbSync();
  if (!db) return;
  db.runSync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, value]);
  notify(key);
}

export function setSettingBool(key: string, value: boolean): void {
  setSetting(key, String(value));
}

export function removeSetting(key: string): void {
  if (!isDbAvailable()) { lsRemove(key); notify(key); return; }
  const db = getDbSync();
  if (!db) return;
  db.runSync('DELETE FROM settings WHERE key = ?', [key]);
  notify(key);
}

/** 清除所有设置 */
export function clearAllSettings(): void {
  if (!isDbAvailable()) { lsClear(); notifyAll(); return; }
  const db = getDbSync();
  if (!db) return;
  db.runSync('DELETE FROM settings');
  notifyAll();
}

/** 仅清除指定 key 集合（登出时清除用户数据，保留设备/外观偏好） */
export function clearUserSettings(userKeys: string[]): void {
  if (userKeys.length === 0) return;
  if (!isDbAvailable()) { userKeys.forEach(k => { lsRemove(k); notify(k); }); return; }
  const db = getDbSync();
  if (!db) return;
  const placeholders = userKeys.map(() => '?').join(',');
  db.runSync(`DELETE FROM settings WHERE key IN (${placeholders})`, userKeys);
  userKeys.forEach(notify);
}

/** 批量写入（用于从 AsyncStorage 一次性迁移） */
export function batchSetSettings(entries: [string, string][]): void {
  if (entries.length === 0) return;
  if (!isDbAvailable()) { entries.forEach(([k, v]) => { lsSet(k, v); }); return; }
  const db = getDbSync();
  if (!db) return;
  for (const [key, value] of entries) {
    db.runSync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, value]);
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
