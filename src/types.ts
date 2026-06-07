export type DemoUser = {
  id: string;
  name: string;
  avatarEmoji: string;
  avatarColor: string;
  isCurrent?: boolean;
};

export type PacketSkinId =
  | 'default'
  | 'tg'
  | 'rare_azure'
  | 'legacy_jade'
  | 'unique_void'
  | 'ancient_flame';

export type DemoEnvelope = {
  id: string;
  channelId: number;
  title: string;
  note: string;
  minReward: number;
  maxReward: number;
  createdAt: number;
  claimedByUserIds: string[];
  accent: string;
  skinId: PacketSkinId;
};

export type DemoWalletEntry = {
  id: string;
  amount: number;
  channelId: number;
  channelName: string;
  envelopeTitle: string;
  at: number;
};

export type DemoChannel = {
  id: number;
  name: string;
  emoji: string;
  theme: string;
  description: string;
  viewers: number;
  onlineUsers: DemoUser[];
  envelopes: DemoEnvelope[];
  packetKinds: readonly PacketSkinId[];
  placeholderGameLabel: string;
  accent: string;
};

export type LoginProfile = DemoUser;
