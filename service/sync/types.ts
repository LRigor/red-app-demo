/**
 * 同步引擎相关类型定义。
 */

/** 频道同步信息（用于 onReconnect 批量补缺） */
export interface SyncChannelInfo {
  id: number;
  cfChannel: string;
}

/** 同步状态 */
export interface SyncState {
  newestPts: number;
  oldestPts: number;
  hasMore: boolean;
  lastSyncAt: number;
}

/** DB 清理配置 */
export interface PruneConfig {
  maxMessagesPerChannel: number;
}

export const DEFAULT_PRUNE_CONFIG: PruneConfig = {
  maxMessagesPerChannel: 500,
};
