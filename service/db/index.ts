/**
 * 本地 SQLite 数据库初始化（Native 端）
 *
 * 使用 expo-sqlite 的 openDatabaseSync（JSI 同步 API），
 * 在模块加载时立即打开数据库并执行建表迁移。
 * 这样 getSetting() 等同步读取函数在任何模块的顶层代码中都能正常工作。
 *
 * Web 端由 `index.web.ts` 接管（Metro 自动按平台选择），所有操作为空实现。
 */
import { openDatabaseSync } from 'expo-sqlite';

import { ALL_MIGRATIONS, APP_DB_SCHEMA_VERSION } from './schema';

const DB_NAME = 'redapp.db';

// 模块加载时同步打开数据库
const db = openDatabaseSync(DB_NAME);

// WAL 模式：允许并发读写
db.execSync('PRAGMA journal_mode = WAL;');

/**
 * schema 版本号迁移：dialogs / messages 表结构变更时升级版本，
 * 旧版本直接 DROP 重建（数据会从 HTTP 同步重新拉，丢失无影响）。
 */
const versionRow = db.getFirstSync<{ user_version: number }>('PRAGMA user_version;');
const currentVersion = versionRow?.user_version ?? 0;
if (currentVersion < APP_DB_SCHEMA_VERSION) {
  // v1→v2：去 platform_id、加 ns；v2→v3：加 sort 列。都用 DROP 重建即可。
  if (currentVersion < 3) {
    db.execSync('DROP TABLE IF EXISTS dialogs;');
  }
  // v3→v4：messages 主键从「裸 pts」改为「channelId_pts」，旧数据已被跨频道写互盖错乱，
  // DROP 重建。sync_state 一并清空，避免 newest_pts 基于错乱数据导致 syncChannel 拉空。
  if (currentVersion < 4) {
    db.execSync('DROP TABLE IF EXISTS messages;');
    db.execSync('DROP TABLE IF EXISTS sync_state;');
  }
  db.execSync(`PRAGMA user_version = ${APP_DB_SCHEMA_VERSION};`);
}

// 同步执行所有建表/建索引语句
for (const sql of ALL_MIGRATIONS) {
  db.execSync(sql);
}

/** 数据库是否可用（Native 端始终为 true） */
export function isDbAvailable(): boolean {
  return true;
}

/** 获取数据库实例 */
export function getDb() {
  return db;
}

/** 获取同步数据库实例（与 getDb 相同，保持 API 兼容） */
export function getDbSync() {
  return db;
}

/** 清空所有业务数据（登出时调用，不含 settings） */
export function clearDatabase(): void {
  db.execSync('DELETE FROM messages;');
  db.execSync('DELETE FROM dialogs;');
  db.execSync('DELETE FROM sync_state;');
  db.execSync('DELETE FROM notifications;');
}

/** 关闭数据库连接 */
export async function closeDatabase(): Promise<void> {
  await db.closeAsync();
}
