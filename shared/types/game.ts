import type { JSX } from 'react';

export interface GamePlatform {
  id: number;
  ns: number;
  name: string;
  icon: string;
  banner: string;
  description: string;
  url: string;
  h5Url: string;
  apkUrl: string;
  phonePrefix: string;
  screenLayout?: 'landscape' | 'portrait';
}

export interface GameBinding {
  ns: number;
  platformName: string;
  platformIcon: string;
  phone: string;
  gameId: string;
  nickname: string;
  vipLevel: number;
  bound: boolean;
  bindRewardHint?: string;
}

export interface GameActivity {
  id: number;
  ns: number;
  no: number;
  name: string;
  icon: string;
  cover: string;
  description: string;
  type: number;
  status: number;
  startAt: string | null;
  endAt: string | null;
  participantCount: number;
  totalClaimCount: number;
}

export interface GameActivityDetail extends GameActivity {
  config: string | null;
}

export interface HotGame {
  name: string;
  desc: string;
  link: string;
  image: string;
  icon: string;
}

export interface GameChannel {
  id: number;
  ns: number;
  name: string;
  icon: string;
  type: number;
}

export interface GamePlatformDetail {
  platform: GamePlatform;
  binding: GameBinding | null;
  activities: GameActivity[];
  games?: HotGame[];
  channels?: GameChannel[];
  channelConfig?: string | null;
}

export interface GameUserInfo {
  gameUid: number;
  username: string;
  nickname: string;
  phone: string;
  balance: number;
  vipLevel: number;
  totalBet: number;
  totalWin: number;
  registerAt: string;
  status: number;
}

export interface GameActivityOrder {
  id: number;
  title: string;
  icon: string;
  desc: string;
  amount: number;
  status: number;
  createdAt: string;
}

export interface ClaimRewardResult {
  redPacketCount: number;
  totalRedPacketCount: number;
  orders: GameActivityOrder[];
}

export interface PlatformWithInfo {
  platform: GamePlatform;
  binding: GameBinding | null;
  gameInfo: GameUserInfo | null;
}

export interface AwardTier {
  id: number;
  award_type: string;
  need_money: number;
  award_value: number;
  today_limit_count: number;
}

export interface ActivityConfig {
  award?: AwardTier[];
  reward_mode?: string;
  recharge_url?: string;
  rules?: string[];
}

export interface GamePlatformState {
  detail: GamePlatformDetail | null;
  gameInfo: GameUserInfo | null;
  loading: boolean;
  refreshing: boolean;
  infoRefreshing: boolean;
  bindModalVisible: boolean;
  activeTab: 'activities' | 'hotGames' | 'channels';
  isBound: boolean;
  platform: GamePlatform | undefined;
  setActiveTab: (tab: 'activities' | 'hotGames' | 'channels') => void;
  onRefresh: () => void;
  handleBindPress: () => void;
  handleInfoRefresh: () => Promise<void>;
  handleUnbind: () => Promise<void>;
  handleBindDismiss: () => void;
  handleBindSuccess: () => void;
  handleOpenPlatformUrl: () => void;
  visitUrl: string | null;
  h5Url: string;
  apkUrl: string;
  handleOpenH5: () => void;
  handleOpenApk: () => void;
  walletBalance: number | null;
  itemCount: number | null;
  redPacketCount: number | null;
  itemLogsActivityNo: number;
}

export interface ActivityDetailState {
  detail: GameActivityDetail | null;
  loading: boolean;
  refreshing: boolean;
  claiming: boolean;
  config: ActivityConfig | null;
  onRefresh: () => void;
  handleClaimReward: () => Promise<void>;
  handleViewOrders: () => void;
  handleBackPress: () => void;
  handleRecharge: () => void;
}

export interface ActivityOrdersState {
  orders: GameActivityOrder[];
  total: number;
  loading: boolean;
  loadingMore: boolean;
  handleLoadMore: () => void;
  handleBackPress: () => void;
  handleRefresh: () => void;
  renderItem: ({ item }: { item: GameActivityOrder }) => JSX.Element;
}

