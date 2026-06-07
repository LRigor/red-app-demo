import React, { useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeInfo,
  Gamepad2,
  Gift,
  House,
  PartyPopper,
  Sparkles,
  UserRound,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import envelopeMochiArt from '../public/red_evelops/1778331007405756177_rKLaEv.webp';
import envelopeTeaArt from '../public/red_evelops/1778991287621767127_rs2v1W.png';
import envelopeLuckyArt from '../public/red_evelops/1778992982146512362_xAyAzG.jpg';
import envelopeCloudArt from '../public/red_evelops/1778994549361954326_Gy4DQq.png';
import gameArenaArt from '../public/games/1778918964736609392_nxL73E.jpg';
import gamePosterArtA from '../public/games/A9cif_2004icon.webp';
import gamePosterArtB from '../public/games/zKQTh_dan777.webp';
import gamePosterArtC from '../public/games/A9cif_2004icon (1).webp';

import {
  buildInitialChannels,
  createDemoLoginProfile,
  createRedEnvelope,
  formatTime,
  getRandomReward,
} from './mock';
import type { DemoChannel, DemoEnvelope, DemoUser, DemoWalletEntry, LoginProfile, PacketSkinId } from './types';

type Page = 'red-envelope' | 'games' | 'admin';

type WalletState = {
  balance: number;
  history: DemoWalletEntry[];
};

type SuccessState = {
  amount: number;
  channelName: string;
  envelopeTitle: string;
};

type NoticeState = {
  title: string;
  message: string;
  tone?: 'default' | 'warning';
};

const PAGE_BG = ['#FFF7FB', '#FFF3E6', '#FFEAF2'] as const;

const PACKET_SKIN_META: Record<
  PacketSkinId,
  {
    label: string;
    icon: string;
    art: string;
    gradient: [string, string];
    glow: string;
    surface: [string, string];
    badgeBg: string;
    badgeBorder: string;
    badgeText: string;
    shadow: string;
  }
> = {
  default: {
    label: '红包',
    icon: '🧧',
    art: envelopeMochiArt,
    gradient: ['#ff7a90', '#ff9f68'],
    glow: 'rgba(255, 255, 255, 0.55)',
    surface: ['#fff3f6', '#ffd8e4'],
    badgeBg: 'rgba(255, 255, 255, 0.94)',
    badgeBorder: 'rgba(255, 122, 144, 0.28)',
    badgeText: '#7b2743',
    shadow: 'rgba(255, 122, 144, 0.24)',
  },
  tg: {
    label: '电报',
    icon: '🐟',
    art: envelopeTeaArt,
    gradient: ['#2AABEE', '#1E88B5'],
    glow: 'rgba(255, 255, 255, 0.32)',
    surface: ['#eaf9ff', '#cfefff'],
    badgeBg: 'rgba(255, 255, 255, 0.92)',
    badgeBorder: 'rgba(42, 171, 238, 0.28)',
    badgeText: '#0f4f7a',
    shadow: 'rgba(42, 171, 238, 0.24)',
  },
  rare_azure: {
    label: '蔚蓝',
    icon: '🌿',
    art: envelopeCloudArt,
    gradient: ['#7BC8FF', '#2F6BFF'],
    glow: 'rgba(255, 255, 255, 0.38)',
    surface: ['#eef7ff', '#d8ecff'],
    badgeBg: 'rgba(255, 255, 255, 0.92)',
    badgeBorder: 'rgba(123, 200, 255, 0.3)',
    badgeText: '#174a8f',
    shadow: 'rgba(47, 107, 255, 0.24)',
  },
  legacy_jade: {
    label: '翡翠',
    icon: '🎭',
    art: envelopeLuckyArt,
    gradient: ['#7BCB7E', '#2F7B43'],
    glow: 'rgba(255, 255, 255, 0.28)',
    surface: ['#edf8ef', '#d9f0dc'],
    badgeBg: 'rgba(255, 255, 255, 0.92)',
    badgeBorder: 'rgba(123, 203, 126, 0.3)',
    badgeText: '#1f5a33',
    shadow: 'rgba(47, 123, 67, 0.22)',
  },
  unique_void: {
    label: '虚空',
    icon: '🔥',
    art: envelopeCloudArt,
    gradient: ['#1A237E', '#0D0221'],
    glow: 'rgba(255, 255, 255, 0.2)',
    surface: ['#24153f', '#0d0221'],
    badgeBg: 'rgba(255, 255, 255, 0.1)',
    badgeBorder: 'rgba(255, 255, 255, 0.2)',
    badgeText: '#f4e9ff',
    shadow: 'rgba(13, 2, 33, 0.38)',
  },
  ancient_flame: {
    label: '烈焰',
    icon: '🔥',
    art: envelopeLuckyArt,
    gradient: ['#FF8A3D', '#B71C1C'],
    glow: 'rgba(255, 255, 255, 0.22)',
    surface: ['#fff0e3', '#ffd9c1'],
    badgeBg: 'rgba(255, 255, 255, 0.92)',
    badgeBorder: 'rgba(255, 138, 61, 0.3)',
    badgeText: '#8b2a12',
    shadow: 'rgba(183, 28, 28, 0.24)',
  },
};

const GAME_ARTS = [gameArenaArt, gamePosterArtA, gamePosterArtB, gamePosterArtC] as const;

const NAV_ITEMS: Array<{ key: Page; label: string; icon: LucideIcon }> = [
  { key: 'red-envelope', label: '红包', icon: House },
  { key: 'games', label: '游戏', icon: Gamepad2 },
  { key: 'admin', label: '管理', icon: BadgeInfo },
];

const CHANNEL_LIST_VARIANTS = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.08,
    },
  },
} as const;

const CHANNEL_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
} as const;

const GAME_ITEMS = [
  {
    id: 'snake',
    title: '贪吃蛇竞技场',
    emoji: '🐍',
    status: '暂不可用',
    hint: '请前往正式版。',
    accent: '#FF6FA2',
    available: false,
    ribbon: '正式版功能',
  },
  {
    id: 'wheel',
    title: '幸运转盘',
    emoji: '🎡',
    status: '预览',
    hint: '后续将加入转盘抽奖和小奖励。',
    accent: '#7B8CFF',
    available: true,
    ribbon: '预览',
  },
  {
    id: 'match3',
    title: '糖果消除',
    emoji: '🍬',
    status: '暂不可用',
    hint: '请前往正式版。',
    accent: '#F4B860',
    available: false,
    ribbon: '正式版功能',
  },
  {
    id: 'rhythm',
    title: '节奏派对',
    emoji: '✨',
    status: '预览',
    hint: '功能即将上线。',
    accent: '#57D6A6',
    available: true,
    ribbon: '预览',
  },
];

const GAME_ARTS_BY_ID: Record<string, string> = {
  snake: gameArenaArt,
  wheel: gamePosterArtA,
  match3: gamePosterArtB,
  rhythm: gamePosterArtC,
};

function getPacketSkinMeta(skinId: PacketSkinId) {
  return PACKET_SKIN_META[skinId] ?? PACKET_SKIN_META.default;
}

function fireRewardConfetti() {
  confetti({
    particleCount: 90,
    spread: 72,
    startVelocity: 30,
    decay: 0.92,
    scalar: 0.9,
    origin: { y: 0.68 },
    colors: ['#ff6fa2', '#ff9f68', '#f7d154', '#7b8cff', '#57d6a6'],
  });
  window.setTimeout(() => {
    confetti({
      particleCount: 35,
      spread: 110,
      startVelocity: 24,
      scalar: 0.7,
      origin: { y: 0.76 },
      colors: ['#ffffff', '#ffd1e2', '#ffe5b6'],
    });
  }, 180);
}


export default function App() {
  const [page, setPage] = useState<Page>('red-envelope');
  const [channels, setChannels] = useState<DemoChannel[]>(() => buildInitialChannels());
  const [selectedChannelId, setSelectedChannelId] = useState<number | null>(channels[0]?.id ?? null);
  const [currentUser, setCurrentUser] = useState<LoginProfile | null>(null);
  const [loginVisible, setLoginVisible] = useState(false);
  const [wallet, setWallet] = useState<WalletState>({ balance: 0, history: [] });
  const [success, setSuccess] = useState<SuccessState | null>(null);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const [controlChannelId, setControlChannelId] = useState<number>(channels[0]?.id ?? 0);
  const [activeGameId, setActiveGameId] = useState<string | null>(null);

  const selectedChannel = useMemo(
    () => channels.find((channel) => channel.id === selectedChannelId) ?? null,
    [channels, selectedChannelId],
  );
  const controlChannel = useMemo(
    () => channels.find((channel) => channel.id === controlChannelId) ?? channels[0] ?? null,
    [channels, controlChannelId],
  );

  const profileChip: DemoUser = currentUser ?? {
    id: 'guest',
    name: '访客',
    avatarEmoji: '🙂',
    avatarColor: '#C6B3FF',
  };

  const handleQuickLogin = () => {
    if (!currentUser) setLoginVisible(true);
  };

  const confirmQuickLogin = () => {
    setCurrentUser(createDemoLoginProfile());
    setLoginVisible(false);
    setNotice({ title: '登录成功', message: '你的资料已准备好。', tone: 'default' });
  };

  const handleLeaveChannel = () => {
    setSelectedChannelId(null);
  };

  const handleGrabEnvelope = (channelId: number, envelopeId: string) => {
    if (!currentUser) {
      setLoginVisible(true);
      return;
    }

    const targetChannel = channels.find((channel) => channel.id === channelId) ?? null;
    const targetEnvelope = targetChannel?.envelopes.find((envelope) => envelope.id === envelopeId) ?? null;

    if (!targetChannel || !targetEnvelope) {
      setNotice({ title: '提示', message: '该红包已不可领取。', tone: 'warning' });
      return;
    }

    if (targetEnvelope.claimedByUserIds.includes(currentUser.id)) {
      setNotice({ title: '已领取过', message: '请尝试其他红包。', tone: 'warning' });
      return;
    }

    const amount = getRandomReward(targetEnvelope.minReward, targetEnvelope.maxReward);
    const claim = {
      amount,
      channelName: targetChannel.name,
      envelopeTitle: targetEnvelope.title,
    };

    setChannels((prev) =>
      prev.map((channel) => {
        if (channel.id !== channelId) return channel;
        return {
          ...channel,
          envelopes: channel.envelopes.map((envelope) =>
            envelope.id === envelopeId
              ? { ...envelope, claimedByUserIds: [...envelope.claimedByUserIds, currentUser.id] }
              : envelope,
          ),
        };
      }),
    );

    setWallet((prev) => ({
      balance: prev.balance + claim.amount,
      history: [
        {
          id: `wallet-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          amount: claim.amount,
          channelId,
          channelName: claim.channelName,
          envelopeTitle: claim.envelopeTitle,
          at: Date.now(),
        },
        ...prev.history,
      ].slice(0, 12),
    }));

    setSuccess({
      amount: claim.amount,
      channelName: claim.channelName,
      envelopeTitle: claim.envelopeTitle,
    });
    fireRewardConfetti();
  };

  const handleSendEnvelope = () => {
    if (!controlChannel) return;
    const envelope = createRedEnvelope(controlChannel.id, controlChannel.accent, controlChannel.packetKinds);
    setChannels((prev) =>
      prev.map((channel) =>
        channel.id === controlChannel.id ? { ...channel, envelopes: [envelope, ...channel.envelopes] } : channel,
      ),
    );
    setSuccess(null);
    setNotice({
      title: '发送成功',
      message: `已向 ${controlChannel.name} 发送红包。`,
      tone: 'default',
    });
  };

  const showOfficialVersionMessage = () => {
    setNotice({
      title: '功能提示',
      message: '请前往正式版。',
      tone: 'warning',
    });
  };

  const handleGamePress = (gameId: string, available: boolean) => {
    setActiveGameId(gameId);
    if (!available) {
      showOfficialVersionMessage();
      return;
    }
    setNotice({
      title: '游戏预览',
      message: '该功能将在正式版上线。',
      tone: 'default',
    });
  };

  return (
    <div className="app" style={{ backgroundImage: `linear-gradient(135deg, ${PAGE_BG.join(', ')})` }}>
      <div className="floating-field" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, index) => (
          <span
            key={index}
            className={`float-orb orb-${(index % 6) + 1}`}
            style={{
              left: `${(index * 9 + 7) % 96}%`,
              animationDelay: `${index * 0.5}s`,
              animationDuration: `${8 + (index % 5)}s`,
            }}
          />
        ))}
      </div>

      <div className="shell">
        <header className="site-header">
          <div className="site-brand">
            <div className="site-logo">🧧</div>
            <div className="site-brand-copy">
              <strong>红包应用</strong>
              <span>直播展示页面</span>
            </div>
          </div>

          <nav className="site-nav" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const active = page === item.key;
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.key}
                  className={`site-nav-link ${active ? 'active' : ''}`}
                  onClick={() => setPage(item.key)}
                  whileHover={{ y: -1, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </motion.button>
              );
            })}
          </nav>

          <div className="site-profile">
            <div className="site-wallet">
              <span><Wallet size={12} /> 钱包</span>
              <strong>{wallet.balance.toLocaleString()} 金币</strong>
            </div>
            <div className="site-user">
              <Avatar emoji={profileChip.avatarEmoji} color={profileChip.avatarColor} size={42} animated />
              <div className="site-user-copy">
                <strong>{profileChip.name}</strong>
                <span>{profileChip.id === 'guest' ? '访客资料' : '已登录'}</span>
              </div>
            </div>
            <button className="btn btn-primary" onClick={handleQuickLogin}>
              <UserRound size={16} />
              {currentUser ? '资料' : '快捷登录'}
            </button>
          </div>
        </header>

        <main className="layout">
          <aside className="left-column">
            {page === 'red-envelope' ? (
              <Panel title="频道列表" subtitle="从左侧选择频道。">
                <motion.div className="channel-grid" variants={CHANNEL_LIST_VARIANTS} initial="hidden" animate="show">
                  {channels.map((channel) => {
                    const active = selectedChannelId === channel.id;
                    return <ChannelCard key={channel.id} channel={channel} active={active} onClick={() => setSelectedChannelId(channel.id)} />;
                  })}
                </motion.div>
              </Panel>
            ) : (
          <Panel
                title={page === 'games' ? '游戏区' : '管理区'}
                subtitle="当前页面的动效展示。"
              >
                <CuteAnimPanel page={page} />
              </Panel>
            )}
          </aside>

          <section className="content-column">
            {page === 'red-envelope' ? (
              <Panel
                title={selectedChannel ? `${selectedChannel.emoji} ${selectedChannel.name}` : '频道详情'}
                subtitle={selectedChannel ? '频道信息和红包。' : '请选择左侧频道进入详情页。'}
                action={
                  selectedChannel ? (
                    <button className="chip-btn" onClick={handleLeaveChannel}>
                      <ArrowLeft size={16} />
                      返回频道列表
                    </button>
                  ) : undefined
                }
              >
                {selectedChannel ? (
                  <ChannelDetail
                    channel={selectedChannel}
                    currentUser={currentUser}
                    onGrab={handleGrabEnvelope}
                  />
                ) : (
                  <EmptyDetailCard onLogin={handleQuickLogin} />
                )}
              </Panel>
            ) : page === 'games' ? (
              <>
                <Panel title="游戏列表" subtitle="包含可用与不可用功能预览的页面。">
                  <div className="games-grid">
                    {GAME_ITEMS.map((game, index) => {
                      const active = activeGameId === game.id;
                      const imageSrc = GAME_ARTS_BY_ID[game.id] ?? GAME_ARTS[index % GAME_ARTS.length];
                      return (
                        <GameCard
                          key={game.id}
                          game={game}
                          active={active}
                          onClick={() => handleGamePress(game.id, game.available)}
                          imageSrc={imageSrc}
                        />
                      );
                    })}
                  </div>
                </Panel>

                <Panel title="活动" subtitle="功能即将上线。">
                  <ActivityPreview onUnavailable={showOfficialVersionMessage} />
                </Panel>
              </>
            ) : (
              <>
                <Panel title="管理面板" subtitle="选择频道并发送新的红包。">
                  <div className="admin-board">
                    <AdminSummary channels={channels} wallet={wallet} />
                    <ControlPanel
                      channels={channels}
                      selectedChannel={controlChannel}
                      selectedChannelId={controlChannelId}
                      onSelectChannel={setControlChannelId}
                      onSend={handleSendEnvelope}
                    />
                  </div>
                </Panel>
              </>
            )}
          </section>
        </main>
      </div>

      <AnimatePresence>
        {loginVisible && (
          <ModalShell onBackdrop={setLoginVisible} title="登录" emoji="✨">
            <p className="modal-text">
              立即生成用户名和头像，无需后端和验证。
            </p>
            <button className="btn btn-primary btn-full" onClick={confirmQuickLogin}>
              <UserRound size={16} />
              登录
            </button>
            <button className="btn btn-ghost btn-full" onClick={() => setLoginVisible(false)}>
              暂不
            </button>
          </ModalShell>
        )}

        {success && (
          <ModalShell onBackdrop={() => setSuccess(null)} title="领取成功" emoji="🎉">
            <div className="success-amount">{success.amount.toLocaleString()} 金币</div>
            <p className="modal-text">{success.channelName} 的 {success.envelopeTitle} 已加入钱包。</p>
            <p className="success-balance">钱包余额：{wallet.balance.toLocaleString()} 金币</p>
            <button className="btn btn-primary btn-full" onClick={() => setSuccess(null)}>
              <Gift size={16} />
              不错！
            </button>
          </ModalShell>
        )}

        {notice && (
          <ModalShell
            onBackdrop={() => setNotice(null)}
            title={notice.title}
            emoji={notice.tone === 'warning' ? '🌷' : '💖'}
          >
            <p className="modal-text">{notice.message}</p>
            <button className={`btn btn-full ${notice.tone === 'warning' ? 'btn-warning' : 'btn-primary'}`} onClick={() => setNotice(null)}>
              <Sparkles size={16} />
              确定
            </button>
          </ModalShell>
        )}
      </AnimatePresence>
    </div>
  );
}

function Panel({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <motion.section className="panel-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </motion.section>
  );
}

function GameCard({
  game,
  active,
  onClick,
  imageSrc,
}: {
  game: {
    id: string;
    title: string;
    emoji: string;
    status: string;
    hint: string;
    accent: string;
    available: boolean;
    ribbon: string;
  };
  active: boolean;
  onClick: () => void;
  imageSrc: string;
}) {
  return (
    <motion.button
      className={`game-card ${active ? 'active' : ''}`}
      onClick={onClick}
      style={{ '--game-accent': game.accent } as React.CSSProperties}
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
    >
      <div className="game-art">
        <img className="game-image" src={imageSrc} alt="" aria-hidden="true" />
        <div className="game-art-glow" />
        <div className="game-ribbon">{game.ribbon}</div>
        <div className="game-emoji">{game.emoji}</div>
        <div className="game-frame" />
      </div>
      <div className="game-copy">
        <div className="game-topline">
          <span className="game-title">{game.title}</span>
          <span className={`game-status ${game.available ? 'preview' : 'unavailable'}`}>{game.status}</span>
        </div>
        <div className="game-hint">{game.hint}</div>
      </div>
    </motion.button>
  );
}

function ActivityPreview({ onUnavailable }: { onUnavailable: () => void }) {
  return (
    <div className="activity-preview">
      <div className="activity-card activity-card-soft">
        <div className="activity-emoji">🎈</div>
        <div>
          <strong>即将上线</strong>
          <p>活动功能暂未开放。</p>
        </div>
      </div>
      <button className="btn btn-soft btn-full" onClick={onUnavailable}>
        请前往正式版
      </button>
    </div>
  );
}

function AdminSummary({ channels, wallet }: { channels: DemoChannel[]; wallet: WalletState }) {
  const totalEnvelopes = channels.reduce((sum, channel) => sum + channel.envelopes.length, 0);
  const liveChannels = channels.length;

  return (
    <div className="admin-summary">
      <div className="admin-summary-head">
        <div className="admin-summary-title">
          <PartyPopper size={18} />
          <span>直播概览</span>
        </div>
        <div className="admin-summary-note">控制面板</div>
      </div>
      <div className="admin-summary-grid">
        <StatBubble label="直播频道" value={String(liveChannels)} />
        <StatBubble label="红包" value={String(totalEnvelopes)} />
        <StatBubble label="钱包余额" value={wallet.balance.toLocaleString()} />
      </div>
    </div>
  );
}

function ChannelCard({
  channel,
  active,
  onClick,
}: {
  channel: DemoChannel;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      className={`channel-card ${active ? 'active' : ''}`}
      onClick={onClick}
      variants={CHANNEL_ITEM_VARIANTS}
      whileHover={{ y: -2, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
    >
      <div className="channel-accent" style={{ background: `linear-gradient(180deg, ${channel.accent}, #FFB6D9)` }}>
        <div className="channel-emoji">{channel.emoji}</div>
      </div>
      <div className="channel-copy">
        <div>
          <div className="channel-name">{channel.name}</div>
          <div className="channel-theme">{channel.theme}</div>
        </div>
        <div className="channel-packets">
          {channel.packetKinds.slice(0, 3).map((skinId) => {
            const skin = getPacketSkinMeta(skinId);
            return (
              <span
                key={skinId}
                className="channel-packet-pill"
                style={{
                  background: `linear-gradient(180deg, ${skin.surface[0]}, ${skin.surface[1]})`,
                  borderColor: skin.gradient[0],
                  boxShadow: `0 8px 16px ${skin.shadow}`,
                  color: skin.badgeText,
                }}
              >
                <span>{skin.icon}</span>
                {skin.label}
              </span>
            );
          })}
        </div>
        <div className="channel-desc">{channel.description}</div>
        <div className="channel-footer">
          <span>{channel.viewers.toLocaleString()} 在线</span>
          <strong>{active ? '进入' : '进入'}</strong>
        </div>
      </div>
    </motion.button>
  );
}

function ChannelDetail({
  channel,
  currentUser,
  onGrab,
}: {
  channel: DemoChannel;
  currentUser: LoginProfile | null;
  onGrab: (channelId: number, envelopeId: string) => void;
}) {
  return (
    <div className="detail-wrap">
      <div className="detail-banner">
        <div className="detail-banner-glow" style={{ background: `linear-gradient(135deg, ${channel.accent}, #FFB6D9)` }} />
        <div className="detail-banner-inner">
          <div className="detail-title-row">
            <div>
              <h3>
                {channel.emoji} {channel.name}
              </h3>
              <p>{channel.description}</p>
            </div>
            <div className="live-pill">直播中</div>
          </div>

          <div className="stat-row">
            <StatBubble label="在线人数" value={channel.viewers.toLocaleString()} />
            <StatBubble label="频道主题" value={channel.theme} />
            <StatBubble label="游戏" value="暂未开放" />
          </div>

          <div className="packet-kind-row">
            {channel.packetKinds.map((skinId) => {
              const skin = getPacketSkinMeta(skinId);
              return (
                <div key={skinId} className="packet-kind-chip" style={{ borderColor: skin.gradient[0] }}>
                  <span className="packet-kind-icon">{skin.icon}</span>
                  <div className="packet-kind-copy">
                    <strong>{skin.label}</strong>
                    <span>主题款式</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="sub-section">
        <h4>红包</h4>
        <div className="envelope-grid">
          {channel.envelopes.map((envelope, index) => (
            <EnvelopeCard
              key={envelope.id}
              envelope={envelope}
              channelName={channel.name}
              currentUserId={currentUser?.id ?? null}
              onGrab={() => onGrab(channel.id, envelope.id)}
              skin={envelope.skinId}
              floatIndex={index}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function EnvelopeCard({
  envelope,
  channelName,
  currentUserId,
  onGrab,
  skin,
  floatIndex,
}: {
  envelope: DemoEnvelope;
  channelName: string;
  currentUserId: string | null;
  onGrab: () => void;
  skin: PacketSkinId;
  floatIndex: number;
}) {
  const grabbed = !!currentUserId && envelope.claimedByUserIds.includes(currentUserId);
  const available = !grabbed;
  const skinMeta = getPacketSkinMeta(skin);

  return (
    <motion.article
      className={`envelope-card ${grabbed ? 'grabbed' : ''}`}
      style={{
        borderColor: skinMeta.gradient[0],
        ['--packet-start' as string]: skinMeta.gradient[0],
        ['--packet-end' as string]: skinMeta.gradient[1],
        ['--packet-surface-start' as string]: skinMeta.surface[0],
        ['--packet-surface-end' as string]: skinMeta.surface[1],
        ['--packet-glow' as string]: skinMeta.glow,
        ['--packet-badge-bg' as string]: skinMeta.badgeBg,
        ['--packet-badge-border' as string]: skinMeta.badgeBorder,
        ['--packet-badge-text' as string]: skinMeta.badgeText,
        ['--packet-shadow' as string]: skinMeta.shadow,
      } as React.CSSProperties}
      initial={{ opacity: 0, y: 10 }}
      animate={{
        opacity: 1,
        y: [0, -3 - (floatIndex % 3), 0],
        rotate: [0, floatIndex % 2 === 0 ? 0.25 : -0.25, 0],
      }}
      transition={{
        opacity: { duration: 0.22 },
        y: {
          duration: 4.6 + (floatIndex % 3) * 0.3,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: floatIndex * 0.12,
        },
        rotate: {
          duration: 5.2 + (floatIndex % 2) * 0.2,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: floatIndex * 0.1,
        },
      }}
      whileHover={{ y: -6, scale: 1.02 }}
    >
      <div className="envelope-art" style={{ background: `linear-gradient(180deg, ${skinMeta.surface[0]}, ${skinMeta.surface[1]})` }}>
        <img className="envelope-image" src={skinMeta.art} alt="" aria-hidden="true" />
        <div className="packet-badge">
          <span className="packet-badge-icon">{skinMeta.icon}</span>
          <span>{skinMeta.label}</span>
        </div>
        <div className="envelope-flap" />
        <div className="envelope-emoji-art">{skinMeta.icon}</div>
        <div className="envelope-face">◕‿◕</div>
        <div className="sparkle sparkle-a" />
        <div className="sparkle sparkle-b" />
      </div>

      <div className="envelope-body">
        <div className="envelope-title">{envelope.title}</div>
        <div className="envelope-note">{envelope.note}</div>
        <div className="envelope-range">
          奖励：{envelope.minReward} - {envelope.maxReward} 金币
        </div>
        <div className="envelope-meta">
          {channelName} · {formatTime(envelope.createdAt)}
        </div>
        <button className={`grab-btn ${available ? '' : 'disabled'}`} disabled={!available} onClick={onGrab}>
          {available ? '领取' : '已领取'}
        </button>
      </div>
    </motion.article>
  );
}

function UserChip({ user, highlight }: { user: DemoUser; highlight?: boolean }) {
  return (
    <div className={`user-chip ${highlight ? 'highlight' : ''}`}>
      <Avatar emoji={user.avatarEmoji} color={user.avatarColor} size={34} />
      <div className="user-chip-copy">
        <strong>{user.name}</strong>
        <span>{highlight ? '你' : '观众'}</span>
      </div>
    </div>
  );
}

function Avatar({ emoji, color, size, animated = false }: { emoji: string; color: string; size: number; animated?: boolean }) {
  return (
    <div className={`avatar ${animated ? 'avatar-animated' : ''}`} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }}>
      <span style={{ fontSize: Math.max(18, Math.round(size * 0.5)) }}>{emoji}</span>
    </div>
  );
}

function StatBubble({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-bubble">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  );
}

function WalletPanel({ wallet }: { wallet: WalletState }) {
  return (
    <div>
      <div className="wallet-top">
        <div className="wallet-value">{wallet.balance.toLocaleString()}</div>
        <div className="wallet-unit">coins</div>
      </div>
      <div className="wallet-hint">所有奖励仅保存在当前浏览器会话中。</div>
      <div className="history-list">
        {wallet.history.length === 0 ? (
          <EmptyInline text="暂无奖励记录，领取一个红包即可开始。" />
        ) : (
          wallet.history.map((item) => (
            <div key={item.id} className="history-item">
              <div className="history-copy">
                <strong>+{item.amount} 金币</strong>
                <span>{item.envelopeTitle}</span>
                <small>
                  {item.channelName} · {formatTime(item.at)}
                </small>
              </div>
              <div className="history-icon">🎁</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ControlPanel({
  channels,
  selectedChannelId,
  selectedChannel,
  onSelectChannel,
  onSend,
}: {
  channels: DemoChannel[];
  selectedChannelId: number;
  selectedChannel: DemoChannel | null;
  onSelectChannel: (channelId: number) => void;
  onSend: () => void;
}) {
  return (
    <div className="control-panel">
      <div className="panel-label">目标频道</div>
      <div className="target-chip">
        <span className="target-chip-emoji">{selectedChannel?.emoji ?? '🧁'}</span>
        <div className="target-chip-copy">
          <strong>{selectedChannel?.name ?? '选择频道'}</strong>
          <span>{selectedChannel ? `${selectedChannel.viewers.toLocaleString()} 在线` : '请在左侧选择频道'}</span>
        </div>
      </div>

      <div className="panel-label">选择频道</div>
      <div className="control-list">
        {channels.map((channel) => {
          const active = channel.id === selectedChannelId;
          return (
            <button
              key={channel.id}
              className={`control-item ${active ? 'active' : ''}`}
              onClick={() => onSelectChannel(channel.id)}
            >
              <div className="control-emoji">{channel.emoji}</div>
              <div className="control-copy">
                <strong>{channel.name}</strong>
                <span>{channel.viewers.toLocaleString()} 在线</span>
              </div>
            </button>
          );
        })}
      </div>

      <button className="btn btn-primary btn-full" onClick={onSend}>
        <PartyPopper size={16} />
        发送红包
      </button>
    </div>
  );
}

function PlaceholderPanel({ onPress }: { onPress: () => void }) {
  return (
    <div className="placeholder">
      <p>暂不包含贪吃蛇和活动。</p>
      <div className="placeholder-actions">
        <button className="chip-btn" onClick={onPress}>
          贪吃蛇
        </button>
        <button className="chip-btn" onClick={onPress}>
          活动
        </button>
      </div>
      <div className="official-text">请前往正式版。</div>
    </div>
  );
}

function CuteAnimPanel({ page }: { page: Exclude<Page, 'red-envelope'> }) {
  const symbols = page === 'games' ? ['🎮', '🍬', '✨', '🫧', '🎠', '💫'] : ['🛠️', '💖', '✨', '🌸', '🧁', '🎀'];

  return (
    <div className={`cute-anim-panel cute-anim-panel-${page}`}>
      <motion.div
        className="cute-anim-orbit"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      >
        {symbols.map((symbol, index) => (
          <motion.span
            key={symbol}
            className="cute-anim-bubble"
            style={{ ['--bubble-index' as string]: index } as React.CSSProperties}
            animate={{ y: [0, -8, 0], scale: [1, 1.06, 1] }}
            transition={{
              duration: 3.8 + index * 0.18,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: index * 0.12,
            }}
          >
            {symbol}
          </motion.span>
        ))}
      </motion.div>
      <div className="cute-anim-copy">
        <strong>{page === 'games' ? '动效预览' : '管理动效'}</strong>
        <span>{page === 'games' ? '仅作动效展示。' : '这里只是简单的动效展示。'}</span>
      </div>
    </div>
  );
}

function HistoryList({ history }: { history: DemoWalletEntry[] }) {
  if (history.length === 0) {
    return <EmptyInline text="首次领取后，这里会显示奖励记录。" />;
  }

  return (
    <div className="history-list">
      {history.map((item) => (
        <div key={item.id} className="history-item">
          <div className="history-copy">
            <strong>+{item.amount} 金币</strong>
            <span>{item.envelopeTitle}</span>
            <small>
              {item.channelName} · {formatTime(item.at)}
            </small>
          </div>
              <div className="history-icon">🎁</div>
        </div>
      ))}
    </div>
  );
}

function EmptyDetailCard({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="empty-detail">
      <div className="empty-emoji">🧡</div>
      <div className="empty-title">请选择一个频道进入</div>
      <div className="empty-text">频道详情页会显示房间信息、在线用户和红包。</div>
      <button className="btn btn-primary" onClick={onLogin}>
        快捷登录
      </button>
    </div>
  );
}

function EmptyInline({ text }: { text: string }) {
  return <div className="empty-inline">{text}</div>;
}

function ModalShell({
  title,
  emoji,
  onBackdrop,
  children,
}: {
  title: string;
  emoji: string;
  onBackdrop: (show: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <motion.div className="modal-overlay" role="dialog" aria-modal="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button className="modal-backdrop" onClick={() => onBackdrop(false)} aria-label="关闭弹窗" />
      <motion.div className="modal-card" initial={{ scale: 0.94, y: 16 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
        <div className="modal-emoji">{emoji}</div>
        <h3>{title}</h3>
        {children}
      </motion.div>
    </motion.div>
  );
}









