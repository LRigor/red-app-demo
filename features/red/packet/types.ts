import type { GestureResponderEvent } from 'react-native';

import type { Translations } from '@/shared/consts/i18n';
import type { ThemeColors } from '@/shared/styles/colors';
import type { ReactionItem } from '@/shared/types/channel';

/** 礼包信息（与后端 dto.Red 对应） */
export interface RedPacket {
  id: number;
  cid: number;
  title: string | Record<string, string>;
  description: string | Record<string, string>;
  type: number;
  totalCount: number;
  claimedCount: number;
  status: number;
  remark: string;
  config: any;
  expiredAt: string | null;
  createdAt: string | null;
}

/** 排行榜条目 */
export interface RankItem {
  rank: number;
  uid: number;
  nickname: string;
  amount: number;
  /** 抢包时间（后端返回 UTC+0 的 "HH:MM:SS" 字符串） */
  grabbedAt: string;
}

/** 抢礼包结果 */
export interface GrabResult {
  rid: number;
  amounts: number[];
  total: number;
  remain: number;
  rank: RankItem[];
}

/** 绑定引导教程单页：视频或图片 + 说明文案 */
export type RedPacketBindTutorialMediaKind = 'video' | 'image';

export interface RedPacketBindTutorialPage {
  kind: RedPacketBindTutorialMediaKind;
  mediaUrl: string;
  body: string;
}

/** 频道礼包卡片：抢包结果 / 错误弹窗状态（hooks/red/use_red_packet_card_biz） */
export interface RedPacketGrabPopupState {
  visible: boolean;
  title: string;
  msg: string;
  isError: boolean;
  actionLabel: string;
  action: (() => void) | null;
  /** 非 null 时弹窗展示两页绑定引导（视频 + 图片），替代纯 title/msg */
  bindTutorial: RedPacketBindTutorialPage[] | null;
  /** 后台 channel.config.show_guide=false 时隐藏视频播放器 */
  hideVideo?: boolean;
}

/** 礼包卡片 Controller 状态：只保存 UI/本地业务状态，不保存可由 props 推导的数据 */
export interface RedPacketCardControllerState {
  localClaimed: number;
  grabbing: boolean;
  showRain: boolean;
  popup: RedPacketGrabPopupState;
}

/** 礼包卡片事件：所有状态变化都通过事件进入 reducer，便于新手按事件流阅读 */
export type RedPacketCardEvent =
  | { type: 'serverClaimedSynced' }
  | { type: 'grabRequested' }
  | { type: 'grabSettled' }
  | {
    type: 'popupShown';
    popup: RedPacketGrabPopupState;
    rain?: boolean;
    localClaimed?: number;
    claimedDelta?: number;
  }
  | { type: 'popupDismissed' };

/* ── 礼包卡片皮肤配置（由 `components/red/packet/red_packet_card.tsx` 底部定义） ── */

/** 礼包卡片皮肤配置接口（新增主题只需 registerSkin 一份配置） */
export interface RedPacketSkin {
  // ---- 等级 ----
  tier: number; // 1-7，对应 普通→神话
  // ---- 结构 ----
  outerPaddingTop: number; // 外层顶部间距
  useGradient: boolean; // 卡片是否使用渐变背景
  cardRadius: number;
  cardPb: number; // Pressable 底部 padding (px)
  contentTopClass: string; // 标题+描述+剩余 区域的 className
  contentBottomClass: string; // config按钮+表情+时间 区域的 className
  showHeaderEmoji: boolean;
  headerEmoji: string;
  showRedId: boolean;
  showDescription: boolean;
  multiImage: boolean;
  imageHeight: number;
  showImageGradient: boolean;
  rankMax: number;
  amountFormat: 'locale' | 'plain';
  configArrowSvg: boolean;
  grabActiveOpacity: number;
  emojiPickerCentered: boolean;
  liveIndicatorInHeader: boolean;
  popupEmoji: string;
  popupOverlayClass: string;
  // ---- 颜色 ----
  resolve: (isDark: boolean, colors: ThemeColors) => SkinColors;
}

/** resolve() 返回的已计算颜色值 */
export interface SkinColors {
  gradientColors: string[];
  cardBg: string;
  imageGradient: string;
  text: string;
  sub: string;
  time: string;
  redId: string;
  remainLabel: string;
  remainLive: string;
  remainEnded: string;
  liveIndicator: string;
  amountLive: string;
  amountEnded: string;
  rankTime: string;
  rankName: string;
  configBg: string;
  configText: string;
  configArrow: string;
  grabGradient: [string[], string[]]; // [抢礼包渐变, 抢x10渐变]
  endedBg: string;
  endedText: string;
  reactionChip: string;
  reactionCount: string;
  popupGradient: [string, string];
  popupTitle: string;
  popupAccent: string;
  popupBtn: [string, string];
  // ---- 等级装饰 ----
  shadowColor: string; // 卡片投影颜色（iOS），高等级用彩色
  tierBadgeBg: string; // 等级徽章背景
  tierBadgeText: string; // 等级徽章文字
  glowColor: string; // 脉冲边框光晕颜色（tier≥4）
  cornerColor: string; // 角标装饰颜色（tier≥3）
  particleColors: string[]; // 粒子特效颜色组
}

/* ── `components/red/packet` 组件 Props / 列表项类型 ── */

/* ── 频道礼包卡片（components/red/packet/red_packet_card.tsx） ── */

/** 频道消息流中的礼包卡片 props */
export interface RedPacketCardProps {
  data: import('@/shared/types/ws_message').WsMsgNewRedPacketData;
  ts: number;
  colors: ThemeColors;
  reactions?: ReactionItem[];
  channelId?: number;
  pts?: number;
  side?: 'left' | 'right';
  /** 频道所属游戏平台 ns（channel.ns），抢包/绑定/教程/配额等均按此过滤 */
  channelNs?: number;
  /** 频道业务配置 JSON 字符串（透传 channel.config，用于读取 show_guide 等开关） */
  channelConfig?: string | null;
}

/** 礼包卡片外观上下文：皮肤、颜色、文案等稳定渲染依赖 */
export interface RedPacketCardViewChrome {
  alignClass: string;
  skin: RedPacketSkin;
  sc: SkinColors;
  colors: ThemeColors;
  isDark: boolean;
  room: RedPacketRoomI18n;
  tierLabel: string;
  resolveField: (value: unknown) => string;
}

/** 礼包卡片业务快照：当前礼包应该展示成什么状态 */
export interface RedPacketCardViewPacket {
  data: import('@/shared/types/ws_message').WsMsgNewRedPacketData;
  ts: number;
  reactions?: ReactionItem[];
  channelId?: number;
  pts?: number;
  rank: RankItem[];
  isLive: boolean;
  remaining: number;
  grabbing: boolean;
  images: string[] | undefined;
  /** 频道所属游戏平台 ns（channel.ns） */
  channelNs?: number;
}

/** 礼包卡片浮层状态：弹窗、礼包雨、排行榜弹层 */
export interface RedPacketCardViewOverlay {
  popup: RedPacketGrabPopupState;
  showRain: boolean;
  rankModalVisible: boolean;
  rankModalKey: number;
}

/** 礼包卡片表情面板状态 */
export interface RedPacketCardViewPicker {
  emojiPickerY: number | undefined;
  emojiPickerVisible: boolean;
}

/** 礼包卡片事件出口：View 不改状态，只把用户动作交回 Controller */
export interface RedPacketCardViewEvents {
  onLongPress: (e: GestureResponderEvent) => void;
  onDismissPicker: () => void;
  onPickerVisibleChange: (v: boolean) => void;
  onOpenRankModal: () => void;
  onCloseRankModal: () => void;
  onGrabOne: () => void;
  onGrabTen: () => void;
  onToggleReaction: (params: import('@/shared/types/emoji_reactions').EmojiReactionsToggleParams) => Promise<import('@/shared/types/channel').ReactionItem[] | void>;
  dismissPopup: () => void;
}

/** 礼包卡片纯渲染层 props：按模块传入，避免一长串散乱参数 */
export interface RedPacketCardViewProps {
  chrome: RedPacketCardViewChrome;
  packet: RedPacketCardViewPacket;
  overlay: RedPacketCardViewOverlay;
  picker: RedPacketCardViewPicker;
  events: RedPacketCardViewEvents;
}

/** 礼包卡片主体内容组件 props（components/red/packet/red_packet_card_content.tsx） */
export interface RedPacketCardContentProps {
  chrome: RedPacketCardViewChrome;
  packet: RedPacketCardViewPacket;
  picker: RedPacketCardViewPicker;
  events: Pick<RedPacketCardViewEvents, 'onOpenRankModal' | 'onPickerVisibleChange' | 'onToggleReaction'>;
}

/** 礼包卡片 config 按钮区 props（components/red/packet/red_packet_config_buttons.tsx） */
export interface RedPacketConfigButtonsProps {
  btns?: import('@/shared/types/ws_message').ConfigButton[][];
  skin: RedPacketSkin;
  sc: SkinColors;
  resolveField: (value: unknown) => string;
}

/** 礼包卡片排行榜单行渲染 props（components/red/packet/rank.tsx） */
export interface RedPacketRankRowProps {
  item: RankItem;
  index: number;
  amountColor: string;
  skin: RedPacketSkin;
  sc: SkinColors;
  timeColor?: string;
  nameColor?: string;
}

/** 礼包卡片排行榜预览 props（components/red/packet/rank.tsx） */
export interface RedPacketRankPreviewProps {
  rank: RankItem[];
  isLive: boolean;
  skin: RedPacketSkin;
  sc: SkinColors;
  room: RedPacketRoomI18n;
  onViewAll: () => void;
}

/** 礼包卡片排行榜弹框 props（components/red/packet/rank.tsx） */
export interface RedPacketRankModalProps {
  visible: boolean;
  onClose: () => void;
  rank: RankItem[];
  isLive: boolean;
  skin: RedPacketSkin;
  sc: SkinColors;
  colors: ThemeColors;
  room: RedPacketRoomI18n;
  images?: string[];
}

/** 礼包卡片抢包结果弹窗 props（components/red/packet/grab_result_popup.tsx） */
export interface RedPacketGrabResultPopupProps {
  popup: RedPacketGrabPopupState;
  sc: SkinColors;
  skin: RedPacketSkin;
  colors: ThemeColors;
  isDark: boolean;
  room: RedPacketRoomI18n;
  images?: string[];
  dismissPopup: () => void;
  /** 频道所属游戏平台 ns（channel.ns） */
  channelNs?: number;
  channelId?: number;
}

/** 频道礼包卡片房间文案（与 `translations.redPacket.room` 对齐） */
export type RedPacketRoomI18n = Translations['redPacket']['room'];

/** 抢礼包核心业务：`useRedPacketCardBiz` */
export interface UseRedPacketCardBizReturn {
  model: {
    data: RedPacketCardProps['data'];
    ts: number;
    reactions?: ReactionItem[];
    channelId?: number;
    pts?: number;
    rank: RankItem[];
    isLive: boolean;
    remaining: number;
    grabbing: boolean;
    images: string[] | undefined;
  };
  overlay: {
    popup: RedPacketGrabPopupState;
    showRain: boolean;
    dismissPopup: () => void;
  };
  handlers: {
    handleGrabOne: () => void;
    handleGrabTen: () => void;
  };
}


/* ── 礼包雨（components/ui/red_packet_rain.tsx） ── */

/** 单个飘落 emoji 的属性快照（每个 drop 在生成时就固定） */
export interface RainDrop {
  key: number;
  emoji: string;
  /** 起始水平位置（px） */
  x: number;
  /** emoji 字号 */
  size: number;
  /** 完成下落的总耗时（ms） */
  duration: number;
  /** 整段下落过程中的总旋转角度（deg） */
  rotate: number;
  /** 左右摇摆的振幅（px） */
  swing: number;
}
