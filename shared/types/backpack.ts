import type { Updater } from 'use-immer';

export interface BackpackItem {
  activityNo: number;
  name: string;
  icon: string;
  description: string;
  count: number;
}

export interface RedPacketSummary {
  totalCount: number;
  totalAmount: number;
}

export interface RedPacketLog {
  id: number;
  rid: number;
  channelName: string;
  amount: number;
  createdAt?: string | null;
}

export type RedLogsViewMode = 'chart' | 'list';

export interface RedLogsContentState {
  summary: RedPacketSummary | null;
  logs: RedPacketLog[];
  total: number;
  loading: boolean;
  loadingMore: boolean;
  viewMode: RedLogsViewMode;
  handleLoadMore: () => void;
  handleBackPress: () => void;
  handleRefresh: () => void;
}

export interface RedLogsState extends RedLogsContentState {
  setViewMode: Updater<RedLogsViewMode>;
}

