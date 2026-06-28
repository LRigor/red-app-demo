/**
 * Web 端 SQLite 桩文件 — Web 不支持 expo-sqlite，所有操作安全跳过。
 *
 * Metro 打包 Web 时会自动选择 `.web.ts` 替代 `.ts`，
 * 因此 Web 端永远不会加载 expo-sqlite 的 WASM 依赖。
 */

export function isDbAvailable(): boolean {
  return false;
}

export function getDb(): any {
  return null;
}

export async function initDatabase(): Promise<void> {
  // Web 端不使用 SQLite，留空实现
}

export async function clearDatabase(): Promise<void> {}

export async function closeDatabase(): Promise<void> {}

export function getDbSync(): any { return null; }
