import type { DemoChannel, DemoEnvelope, DemoUser, LoginProfile, PacketSkinId } from './types';

const AVATAR_EMOJIS = ['🐼', '🐰', '🐱', '🦊', '🐻', '🧋', '🍓', '🌙', '⭐', '🍡'];
const AVATAR_COLORS = ['#FF7A90', '#FF9F68', '#F7D154', '#79C8FF', '#9C89FF', '#57D6A6', '#FF6DB1', '#FFA94D'];
const NAME_PREFIXES = ['麻糬', '熊猫', '泡泡', '月亮', '桃子', '花花', '星星', '琪琪', '海苔', '芒果'];
const NAME_SUFFIXES = ['豆豆', '莓莓', '云云', '猫猫', '包包', '露露', '闪闪', '糖糖', '点点', '月月'];
const PACKET_SKIN_IDS: PacketSkinId[] = ['default', 'tg', 'rare_azure', 'legacy_jade', 'unique_void', 'ancient_flame'];

const CHANNEL_SEEDS = [
  { id: 1001, name: '麻糬直播', emoji: '🐰', theme: '柔粉与糖果爱心', description: '一个热闹的综合频道，聊天活跃，红包不断。', viewers: 1288, accent: '#FF6FA2', packetKinds: ['default', 'tg', 'rare_azure'], placeholderGameLabel: '贪吃蛇' },
  { id: 1002, name: '奶茶舞台', emoji: '🧋', theme: '奶茶色暖光', description: '一个适合听音乐、看反应和领取惊喜奖励的房间。', viewers: 963, accent: '#F4B860', packetKinds: ['tg', 'default', 'legacy_jade'], placeholderGameLabel: '活动' },
  { id: 1003, name: '招财猫房间', emoji: '🐱', theme: '金色招财与爪印', description: '一个充满活跃观众、图标和彩蛋红包时刻的幸运房间。', viewers: 1742, accent: '#FF8C42', packetKinds: ['default', 'ancient_flame', 'unique_void'], placeholderGameLabel: '对战模式' },
  { id: 1004, name: '糖果云房间', emoji: '🍭', theme: '云朵糖果嘉年华', description: '一个明亮的房间，像直播间一样充满贴纸和彩带氛围。', viewers: 744, accent: '#7B8CFF', packetKinds: ['tg', 'rare_azure', 'legacy_jade'], placeholderGameLabel: '小游戏' },
] as const;

const ENVELOPE_TEMPLATES = [
  { title: '小幸运红包', note: '先到先得。', minReward: 2, maxReward: 10 },
  { title: '熊猫惊喜', note: '给活跃观众的小惊喜。', minReward: 4, maxReward: 16 },
  { title: '麻糬礼盒', note: '特别红包。', minReward: 1, maxReward: 12 },
  { title: '糖果礼花', note: '明亮闪耀，伴随一点小奖励。', minReward: 3, maxReward: 18 },
] as const;

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function uid(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`;
}

function buildUser(seed?: string, current = false): DemoUser {
  const name = seed ?? `${pick(NAME_PREFIXES)}${pick(NAME_SUFFIXES)}`;
  return {
    id: uid(name.toLowerCase()),
    name,
    avatarEmoji: pick(AVATAR_EMOJIS),
    avatarColor: pick(AVATAR_COLORS),
    isCurrent: current,
  };
}

function pickSkin(channelId: number, index = 0, preferredKinds: readonly PacketSkinId[] = PACKET_SKIN_IDS): PacketSkinId {
  if (preferredKinds.length === 0) return 'default';
  return preferredKinds[(channelId + index) % preferredKinds.length];
}

function buildEnvelope(channelId: number, accent: string, templateIndex = 0, skinId?: PacketSkinId, preferredKinds: readonly PacketSkinId[] = PACKET_SKIN_IDS): DemoEnvelope {
  const template = ENVELOPE_TEMPLATES[templateIndex % ENVELOPE_TEMPLATES.length];
  return {
    id: uid(`env-${channelId}`),
    channelId,
    title: template.title,
    note: template.note,
    minReward: template.minReward,
    maxReward: template.maxReward,
    createdAt: Date.now(),
    claimedByUserIds: [],
    accent,
    skinId: skinId ?? pickSkin(channelId, templateIndex, preferredKinds),
  };
}

function buildOnlineUsers(channelId: number): DemoUser[] {
  return Array.from({ length: 6 }, (_, index) => buildUser(`观众${channelId}-${index + 1}`));
}

export function buildInitialChannels(): DemoChannel[] {
  return CHANNEL_SEEDS.map((seed, index) => ({
    ...seed,
    onlineUsers: buildOnlineUsers(seed.id),
    envelopes: [
      buildEnvelope(seed.id, seed.accent, index, seed.packetKinds[index % seed.packetKinds.length], seed.packetKinds),
      index % 2 === 0
        ? buildEnvelope(seed.id, seed.accent, index + 1, seed.packetKinds[(index + 1) % seed.packetKinds.length], seed.packetKinds)
        : buildEnvelope(seed.id, seed.accent, index + 2, seed.packetKinds[(index + 2) % seed.packetKinds.length], seed.packetKinds),
    ],
  }));
}

export function createDemoLoginProfile(): LoginProfile {
  return buildUser();
}

export function createRedEnvelope(channelId: number, accent: string, preferredKinds: readonly PacketSkinId[] = PACKET_SKIN_IDS): DemoEnvelope {
  return buildEnvelope(
    channelId,
    accent,
    randInt(0, ENVELOPE_TEMPLATES.length - 1),
    pickSkin(channelId, randInt(0, preferredKinds.length - 1), preferredKinds),
    preferredKinds,
  );
}

export function getRandomReward(min: number, max: number): number {
  return randInt(min, max);
}

export function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}



