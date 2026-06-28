/**
 * 本地 SQLite 数据库 Schema — 参考 Telegram Android 的 MessagesStorage 表结构。
 *
 * messages  → TG 的 messages 表（按频道+pts 索引，支持分页查询）
 * dialogs   → TG 的 dialogs 表（会话列表，含最后消息快照）
 * sync_state → TG 的 Hole 概念（记录每个频道的同步进度，用于增量拉取）
 */

/** ── SQL 建表语句 ── */

export const CREATE_MESSAGES_TABLE = `
CREATE TABLE IF NOT EXISTS messages (
  id          TEXT    PRIMARY KEY,
  channel_id  INTEGER NOT NULL,
  cf_channel  TEXT    NOT NULL,
  type        INTEGER DEFAULT 0,
  sender      TEXT,
  content     TEXT,
  raw_json    TEXT,
  pts         INTEGER NOT NULL,
  views       INTEGER DEFAULT 0,
  reactions   TEXT,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER
);
`;

export const CREATE_MESSAGES_IDX = `
CREATE INDEX IF NOT EXISTS idx_msg_channel_pts ON messages(channel_id, pts);
`;

export const CREATE_MESSAGES_CF_IDX = `
CREATE INDEX IF NOT EXISTS idx_msg_cf_pts ON messages(cf_channel, pts);
`;

export const CREATE_DIALOGS_TABLE = `
CREATE TABLE IF NOT EXISTS dialogs (
  peer_type     INTEGER NOT NULL,
  peer_id       INTEGER NOT NULL,
  name          TEXT,
  icon          TEXT,
  cf_channel    TEXT,
  channel_type  INTEGER,
  ns            INTEGER,
  description   TEXT,
  sort          REAL DEFAULT 0,
  pinned        INTEGER DEFAULT 0,
  muted         INTEGER DEFAULT 0,
  unread_count  INTEGER DEFAULT 0,
  last_msg_json TEXT,
  last_msg_pts  INTEGER,
  last_msg_at   INTEGER,
  updated_at    INTEGER,
  PRIMARY KEY (peer_type, peer_id)
);
`;

export const CREATE_DIALOGS_CF_IDX = `
CREATE INDEX IF NOT EXISTS idx_dialog_cf ON dialogs(cf_channel);
`;

// 主页列表排序：置顶在前，再按服务端下发的 sort 升序，最后按 peer_id 升序
export const CREATE_DIALOGS_SORT_IDX = `
CREATE INDEX IF NOT EXISTS idx_dialog_sort ON dialogs(pinned DESC, sort ASC, peer_id ASC);
`;

export const CREATE_SYNC_STATE_TABLE = `
CREATE TABLE IF NOT EXISTS sync_state (
  channel_id       INTEGER PRIMARY KEY,
  cf_channel       TEXT,
  last_sync_at     INTEGER,
  newest_pts       INTEGER,
  oldest_pts       INTEGER,
  has_more_history INTEGER DEFAULT 1
);
`;

export const CREATE_SETTINGS_TABLE = `
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

export const CREATE_NOTIFICATIONS_TABLE = `
CREATE TABLE IF NOT EXISTS notifications (
  id         TEXT    PRIMARY KEY,
  type       INTEGER NOT NULL DEFAULT 0,
  sub_type   TEXT,
  title      TEXT,
  content    TEXT,
  icon       TEXT,
  is_read    INTEGER DEFAULT 0,
  raw_json   TEXT,
  created_at TEXT    NOT NULL
);
`;

export const CREATE_NOTIFICATIONS_IDX = `
CREATE INDEX IF NOT EXISTS idx_notif_created ON notifications(created_at DESC);
`;

/**
 * SQLite 当前业务版本号；每次 schema 不兼容变更时 +1,
 * `service/db/index.ts` 启动时用 `PRAGMA user_version` 对比并执行迁移逻辑。
 *
 * 历史变更：
 *  v1 → v2  dialogs 表去掉 `platform_id` 列，新增 `ns` 列
 *           （旧值由 HTTP 同步自动回填，不做就地迁移）
 *  v2 → v3  dialogs 表新增 `sort` 列；主页列表排序改为 pinned + sort + peer_id
 *           （旧记录 sort 默认 0，HTTP 同步会回填真实 sort）
 *  v3 → v4  messages 表主键格式从「裸 pts」改为「channelId_pts」（修复跨频道 pts
 *           冲突互盖的 bug）；旧表数据可能已被其他频道覆盖错乱，直接 DROP 重建，
 *           syncChannel 会从 HTTP 重新拉取。sync_state 也一并清空，避免 newest_pts
 *           基于错乱数据生成。
 */
export const APP_DB_SCHEMA_VERSION = 4;

/** 所有建表/建索引语句（按依赖顺序） */
export const ALL_MIGRATIONS = [
  CREATE_MESSAGES_TABLE,
  CREATE_MESSAGES_IDX,
  CREATE_MESSAGES_CF_IDX,
  CREATE_DIALOGS_TABLE,
  CREATE_DIALOGS_CF_IDX,
  CREATE_DIALOGS_SORT_IDX,
  CREATE_SYNC_STATE_TABLE,
  CREATE_SETTINGS_TABLE,
  CREATE_NOTIFICATIONS_TABLE,
  CREATE_NOTIFICATIONS_IDX,
];
