/**
 * 礼包卡片皮肤配置：按稀有度 T1→T7 分级。
 * default 为基准，其他皮肤只写差异字段后合并。新增皮肤只需添加 OVERRIDES + 注册到 SKIN_MAP。
 *
 * 等级体系（参考暗黑3 / AION 装备系统）：
 *   T1 普通(default) → T2 稀有(rare_azure) → T3 传承(legacy_jade)
 *   → T4 唯一(unique_void) → T5 远古(ancient_flame) → T6 太古(primal_aurora)
 *   → T7 神话(mythic_cosmos)
 */
import type { RedPacketSkin } from './types';

/* ═══════════════════════════════════════════════════════════
 * T1  普通  ·  经典红金
 * ═══════════════════════════════════════════════════════════ */

const DEFAULT_SKIN: RedPacketSkin = {
    tier: 1,
    outerPaddingTop: 0,
    useGradient: true,
    cardRadius: 18,
    cardPb: 0,
    contentTopClass: 'px-3.5 pt-3.5',
    contentBottomClass: 'px-3.5 pb-3.5',
    showHeaderEmoji: true,
    headerEmoji: '🧧',
    showRedId: true,
    showDescription: false,
    multiImage: false,
    imageHeight: 160,
    showImageGradient: true,
    rankMax: 200,
    amountFormat: 'locale',
    configArrowSvg: false,
    grabActiveOpacity: 0.8,
    emojiPickerCentered: false,
    liveIndicatorInHeader: true,
    popupEmoji: '🧧',
    popupOverlayClass: 'flex-1 justify-center items-center bg-black/50',
    resolve: (isDark) => ({
        gradientColors: isDark ? ['#8B1A1A', '#C0392B', '#E74C3C'] : ['#9B1B1B', '#C0392B', '#D4443A'],
        cardBg: '',
        imageGradient: isDark ? '#8B1A1A' : '#9B1B1B',
        text: '#FFFFFF',
        sub: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.5)',
        time: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.5)',
        redId: isDark ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.45)',
        remainLabel: isDark ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.7)',
        remainLive: '#FFD700',
        remainEnded: 'rgba(255,255,255,0.7)',
        liveIndicator: '#FFD700',
        amountLive: '#FFD700',
        amountEnded: '#FFD700',
        rankTime: 'rgba(255,255,255,0.6)',
        rankName: 'rgba(255,255,255,0.75)',
        configBg: 'rgba(255,255,255,0.2)',
        configText: '#FFFFFF',
        configArrow: '#FFFFFF',
        grabGradient: [['#FF6B6B', '#EE5A24', '#D4443A'], ['#FFD700', '#FF8C00', '#FF6347']],
        endedBg: 'rgba(0,0,0,0.3)',
        endedText: isDark ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.6)',
        reactionChip: 'rgba(255,255,255,0.15)',
        reactionCount: isDark ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.7)',
        popupGradient: ['#E74C3C', '#C0392B'],
        popupTitle: '#D4443A',
        popupAccent: '#FFD700',
        popupBtn: ['#FF6B6B', '#EE5A24'],
        // 等级装饰
        shadowColor: '#000000',
        tierBadgeBg: 'transparent',
        tierBadgeText: 'transparent',
        glowColor: 'transparent',
        cornerColor: 'transparent',
        particleColors: [],
    }),
};

/* ═══════════════════════════════════════════════════════════
 * TG  Telegram 风格（独立布局，不参与等级体系）
 * ═══════════════════════════════════════════════════════════ */

const TG_OVERRIDES: Partial<RedPacketSkin> = {
    tier: 0,
    outerPaddingTop: 28,
    useGradient: false,
    cardRadius: 10,
    cardPb: 4,
    contentTopClass: 'px-2 pt-3 pb-1',
    contentBottomClass: 'px-2 pb-1',
    showHeaderEmoji: false,
    headerEmoji: '',
    showRedId: false,
    showDescription: true,
    multiImage: true,
    imageHeight: 180,
    showImageGradient: false,
    amountFormat: 'plain',
    configArrowSvg: true,
    grabActiveOpacity: 0.7,
    emojiPickerCentered: true,
    liveIndicatorInHeader: false,
    popupEmoji: '💰',
    popupOverlayClass: 'flex-1 justify-center items-center pt-30 bg-black/55',
    resolve: (isDark, colors) => ({
        gradientColors: [],
        cardBg: colors.card,
        imageGradient: '',
        text: colors.text,
        sub: colors.textSecondary,
        time: colors.textSecondary,
        redId: '',
        remainLabel: colors.text,
        remainLive: '#22C55E',
        remainEnded: '#EF4444',
        liveIndicator: '#22C55E',
        amountLive: '#22C55E',
        amountEnded: '#EF4444',
        rankTime: colors.text,
        rankName: colors.text,
        configBg: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
        configText: colors.text,
        configArrow: colors.textSecondary,
        grabGradient: [['#22C55E', '#16A34A'], ['#3B82F6', '#6366F1']],
        endedBg: isDark ? '#2C3E50' : '#F0F0F5',
        endedText: colors.textSecondary,
        reactionChip: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
        reactionCount: colors.textSecondary,
        popupGradient: ['#22C55E', '#16A34A'],
        popupTitle: colors.text,
        popupAccent: '#22C55E',
        popupBtn: ['#22C55E', '#16A34A'],
        shadowColor: '#000000',
        tierBadgeBg: 'transparent',
        tierBadgeText: 'transparent',
        glowColor: 'transparent',
        cornerColor: 'transparent',
        particleColors: [],
    }),
};

/* ═══════════════════════════════════════════════════════════
 * T2  稀有  ·  翡翠（绿色系）
 * ═══════════════════════════════════════════════════════════ */

const RARE_AZURE_OVERRIDES: Partial<RedPacketSkin> = {
    tier: 2,
    headerEmoji: '🍀',
    popupEmoji: '🍀',
    resolve: (isDark) => ({
        gradientColors: isDark ? ['#0A3622', '#1B5E20', '#2E7D32'] : ['#0D4228', '#1B5E20', '#388E3C'],
        cardBg: '',
        imageGradient: isDark ? '#0A3622' : '#0D4228',
        text: '#FFFFFF',
        sub: 'rgba(255,255,255,0.7)',
        time: 'rgba(255,255,255,0.65)',
        redId: 'rgba(255,255,255,0.55)',
        remainLabel: 'rgba(255,255,255,0.85)',
        remainLive: '#A5D6A7',
        remainEnded: 'rgba(255,255,255,0.6)',
        liveIndicator: '#A5D6A7',
        amountLive: '#A5D6A7',
        amountEnded: '#81C784',
        rankTime: 'rgba(255,255,255,0.6)',
        rankName: 'rgba(255,255,255,0.75)',
        configBg: 'rgba(255,255,255,0.15)',
        configText: '#FFFFFF',
        configArrow: '#FFFFFF',
        grabGradient: [['#66BB6A', '#43A047', '#2E7D32'], ['#A5D6A7', '#81C784', '#66BB6A']],
        endedBg: 'rgba(0,0,0,0.3)',
        endedText: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.6)',
        reactionChip: 'rgba(255,255,255,0.15)',
        reactionCount: 'rgba(255,255,255,0.8)',
        popupGradient: ['#2E7D32', '#1B5E20'],
        popupTitle: '#2E7D32',
        popupAccent: '#66BB6A',
        popupBtn: ['#66BB6A', '#2E7D32'],
        shadowColor: '#1B5E20',
        tierBadgeBg: 'rgba(76,175,80,0.25)',
        tierBadgeText: '#A5D6A7',
        glowColor: 'transparent',
        cornerColor: 'transparent',
        particleColors: [],
    }),
};

/* ═══════════════════════════════════════════════════════════
 * T3  传承  ·  冰蓝（蓝色系）
 * ═══════════════════════════════════════════════════════════ */

const LEGACY_JADE_OVERRIDES: Partial<RedPacketSkin> = {
    tier: 3,
    headerEmoji: '🏮',
    popupEmoji: '🏮',
    resolve: (isDark) => ({
        gradientColors: isDark ? ['#0C2D48', '#1565C0', '#42A5F5'] : ['#0D47A1', '#1976D2', '#42A5F5'],
        cardBg: '',
        imageGradient: isDark ? '#0C2D48' : '#0D47A1',
        text: '#FFFFFF',
        sub: 'rgba(255,255,255,0.7)',
        time: 'rgba(255,255,255,0.65)',
        redId: 'rgba(255,255,255,0.55)',
        remainLabel: 'rgba(255,255,255,0.85)',
        remainLive: '#90CAF9',
        remainEnded: 'rgba(255,255,255,0.6)',
        liveIndicator: '#90CAF9',
        amountLive: '#90CAF9',
        amountEnded: '#64B5F6',
        rankTime: 'rgba(255,255,255,0.6)',
        rankName: 'rgba(255,255,255,0.75)',
        configBg: 'rgba(255,255,255,0.15)',
        configText: '#FFFFFF',
        configArrow: '#FFFFFF',
        grabGradient: [['#42A5F5', '#1976D2', '#0D47A1'], ['#80DEEA', '#26C6DA', '#0097A7']],
        endedBg: 'rgba(0,0,0,0.3)',
        endedText: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.6)',
        reactionChip: 'rgba(255,255,255,0.15)',
        reactionCount: 'rgba(255,255,255,0.8)',
        popupGradient: ['#1976D2', '#0D47A1'],
        popupTitle: '#1976D2',
        popupAccent: '#42A5F5',
        popupBtn: ['#42A5F5', '#1976D2'],
        shadowColor: '#1976D2',
        tierBadgeBg: 'rgba(66,165,245,0.25)',
        tierBadgeText: '#90CAF9',
        glowColor: '#42A5F5',
        cornerColor: '#90CAF9',
        particleColors: [],
    }),
};

/* ═══════════════════════════════════════════════════════════
 * T4  唯一  ·  琥珀（黄色系，参考 AION 黄装）
 * ═══════════════════════════════════════════════════════════ */

const UNIQUE_VOID_OVERRIDES: Partial<RedPacketSkin> = {
    tier: 4,
    headerEmoji: '⭐',
    popupEmoji: '⭐',
    resolve: (isDark) => ({
        gradientColors: isDark ? ['#3E2700', '#7A5100', '#B37700'] : ['#4A2E00', '#8B6200', '#C48A00'],
        cardBg: '',
        imageGradient: isDark ? '#3E2700' : '#4A2E00',
        text: '#FFFFFF',
        sub: 'rgba(255,255,255,0.7)',
        time: 'rgba(255,255,255,0.65)',
        redId: 'rgba(255,255,255,0.55)',
        remainLabel: 'rgba(255,255,255,0.85)',
        remainLive: '#FFE082',
        remainEnded: 'rgba(255,255,255,0.6)',
        liveIndicator: '#FFE082',
        amountLive: '#FFE082',
        amountEnded: '#FFD54F',
        rankTime: 'rgba(255,255,255,0.6)',
        rankName: 'rgba(255,255,255,0.75)',
        configBg: 'rgba(255,224,130,0.12)',
        configText: '#FFFFFF',
        configArrow: '#FFE082',
        grabGradient: [['#FFC107', '#FFA000', '#E65100'], ['#FFE082', '#FFD54F', '#FFC107']],
        endedBg: 'rgba(0,0,0,0.3)',
        endedText: 'rgba(255,255,255,0.65)',
        reactionChip: 'rgba(255,224,130,0.12)',
        reactionCount: 'rgba(255,255,255,0.8)',
        popupGradient: ['#B37700', '#7A5100'],
        popupTitle: '#FFC107',
        popupAccent: '#FFD54F',
        popupBtn: ['#FFC107', '#E65100'],
        shadowColor: '#FFA000',
        tierBadgeBg: 'rgba(255,193,7,0.25)',
        tierBadgeText: '#FFE082',
        glowColor: '#FFC107',
        cornerColor: '#FFD54F',
        particleColors: ['#FFE082', '#FFD54F', '#FFC107', '#FFAB00'],
    }),
};

/* ═══════════════════════════════════════════════════════════
 * T5  远古  ·  暗金烈焰
 * ═══════════════════════════════════════════════════════════ */

const ANCIENT_FLAME_OVERRIDES: Partial<RedPacketSkin> = {
    tier: 5,
    headerEmoji: '🔥',
    popupEmoji: '🔥',
    resolve: (isDark) => ({
        gradientColors: isDark ? ['#3E1600', '#7B3F00', '#BF6900'] : ['#4E1A00', '#8B4500', '#CC7700'],
        cardBg: '',
        imageGradient: isDark ? '#3E1600' : '#4E1A00',
        text: '#FFFFFF',
        sub: 'rgba(255,255,255,0.7)',
        time: 'rgba(255,255,255,0.65)',
        redId: 'rgba(255,255,255,0.55)',
        remainLabel: 'rgba(255,255,255,0.85)',
        remainLive: '#FFD700',
        remainEnded: 'rgba(255,255,255,0.6)',
        liveIndicator: '#FFD700',
        amountLive: '#FFD700',
        amountEnded: '#FFC107',
        rankTime: 'rgba(255,255,255,0.6)',
        rankName: 'rgba(255,255,255,0.75)',
        configBg: 'rgba(255,215,0,0.15)',
        configText: '#FFFFFF',
        configArrow: '#FFD700',
        grabGradient: [['#FFB300', '#FF8F00', '#E65100'], ['#FFD700', '#FFC107', '#FF9800']],
        endedBg: 'rgba(0,0,0,0.35)',
        endedText: 'rgba(255,255,255,0.65)',
        reactionChip: 'rgba(255,215,0,0.15)',
        reactionCount: 'rgba(255,255,255,0.8)',
        popupGradient: ['#E65100', '#BF360C'],
        popupTitle: '#FFB300',
        popupAccent: '#FFD700',
        popupBtn: ['#FFB300', '#E65100'],
        shadowColor: '#FF8F00',
        tierBadgeBg: 'rgba(255,183,0,0.3)',
        tierBadgeText: '#FFD54F',
        glowColor: '#FFB300',
        cornerColor: '#FFD700',
        particleColors: ['#FFD700', '#FF8F00', '#FFAB00', '#FFE082'],
    }),
};

/* ═══════════════════════════════════════════════════════════
 * T6  太古  ·  极光幻彩
 * ═══════════════════════════════════════════════════════════ */

const PRIMAL_AURORA_OVERRIDES: Partial<RedPacketSkin> = {
    tier: 6,
    headerEmoji: '🌌',
    popupEmoji: '🌌',
    resolve: (isDark) => ({
        gradientColors: isDark
            ? ['#004D40', '#00695C', '#00897B', '#26A69A']
            : ['#00574B', '#00796B', '#009688', '#4DB6AC'],
        cardBg: '',
        imageGradient: isDark ? '#004D40' : '#00574B',
        text: '#FFFFFF',
        sub: 'rgba(255,255,255,0.75)',
        time: 'rgba(255,255,255,0.65)',
        redId: 'rgba(255,255,255,0.55)',
        remainLabel: 'rgba(255,255,255,0.85)',
        remainLive: '#80CBC4',
        remainEnded: 'rgba(255,255,255,0.6)',
        liveIndicator: '#80CBC4',
        amountLive: '#80CBC4',
        amountEnded: '#4DB6AC',
        rankTime: 'rgba(255,255,255,0.6)',
        rankName: 'rgba(255,255,255,0.75)',
        configBg: 'rgba(128,203,196,0.15)',
        configText: '#FFFFFF',
        configArrow: '#80CBC4',
        grabGradient: [['#26A69A', '#00897B', '#00695C'], ['#80CBC4', '#4DB6AC', '#26A69A']],
        endedBg: 'rgba(0,0,0,0.3)',
        endedText: 'rgba(255,255,255,0.65)',
        reactionChip: 'rgba(128,203,196,0.15)',
        reactionCount: 'rgba(255,255,255,0.8)',
        popupGradient: ['#00897B', '#004D40'],
        popupTitle: '#26A69A',
        popupAccent: '#80CBC4',
        popupBtn: ['#26A69A', '#00897B'],
        shadowColor: '#00897B',
        tierBadgeBg: 'rgba(38,166,154,0.3)',
        tierBadgeText: '#80CBC4',
        glowColor: '#26A69A',
        cornerColor: '#80CBC4',
        particleColors: ['#80CBC4', '#B2DFDB', '#4DB6AC', '#E0F2F1', '#CE93D8', '#90CAF9'],
    }),
};

/* ═══════════════════════════════════════════════════════════
 * T7  神话  ·  星宇创世
 * ═══════════════════════════════════════════════════════════ */

const MYTHIC_COSMOS_OVERRIDES: Partial<RedPacketSkin> = {
    tier: 7,
    headerEmoji: '🔮',
    popupEmoji: '🔮',
    resolve: (isDark) => ({
        gradientColors: isDark ? ['#1A0533', '#4A148C', '#7B1FA2'] : ['#2A0845', '#4A148C', '#8E24AA'],
        cardBg: '',
        imageGradient: isDark ? '#1A0533' : '#2A0845',
        text: '#FFFFFF',
        sub: 'rgba(255,255,255,0.75)',
        time: 'rgba(255,255,255,0.65)',
        redId: 'rgba(255,255,255,0.55)',
        remainLabel: 'rgba(255,255,255,0.9)',
        remainLive: '#CE93D8',
        remainEnded: 'rgba(255,255,255,0.6)',
        liveIndicator: '#CE93D8',
        amountLive: '#CE93D8',
        amountEnded: '#BA68C8',
        rankTime: 'rgba(255,255,255,0.6)',
        rankName: 'rgba(255,255,255,0.8)',
        configBg: 'rgba(206,147,216,0.12)',
        configText: '#FFFFFF',
        configArrow: '#CE93D8',
        grabGradient: [['#AB47BC', '#8E24AA', '#6A1B9A'], ['#CE93D8', '#BA68C8', '#AB47BC']],
        endedBg: 'rgba(0,0,0,0.4)',
        endedText: 'rgba(255,255,255,0.65)',
        reactionChip: 'rgba(206,147,216,0.12)',
        reactionCount: 'rgba(255,255,255,0.8)',
        popupGradient: ['#8E24AA', '#4A148C'],
        popupTitle: '#AB47BC',
        popupAccent: '#CE93D8',
        popupBtn: ['#AB47BC', '#7B1FA2'],
        shadowColor: '#7B1FA2',
        tierBadgeBg: 'rgba(171,71,188,0.3)',
        tierBadgeText: '#CE93D8',
        glowColor: '#AB47BC',
        cornerColor: '#CE93D8',
        particleColors: ['#CE93D8', '#E1BEE7', '#AB47BC', '#BA68C8'],
    }),
};

/* ═══════════════════════════════════════════════════════════
 * 黑金  ·  luxury_noir（独立奢华主题，不参与 T1-T7 等级体系）
 * 纯黑底 + 金色描边/文字/粒子，参考高端游戏大厅视觉风格
 * ═══════════════════════════════════════════════════════════ */

const LUXURY_NOIR_OVERRIDES: Partial<RedPacketSkin> = {
    tier: 8,
    headerEmoji: '👑',
    popupEmoji: '👑',
    resolve: () => ({
        gradientColors: ['#0A0A0A', '#141414', '#1C1C1C'],
        cardBg: '',
        imageGradient: '#0A0A0A',
        text: '#FFD700',
        sub: 'rgba(255,215,0,0.55)',
        time: 'rgba(255,215,0,0.45)',
        redId: 'rgba(255,215,0,0.4)',
        remainLabel: 'rgba(255,215,0,0.7)',
        remainLive: '#FFD700',
        remainEnded: 'rgba(255,215,0,0.4)',
        liveIndicator: '#FFD700',
        amountLive: '#FFD700',
        amountEnded: '#DAA520',
        rankTime: 'rgba(255,215,0,0.5)',
        rankName: 'rgba(255,215,0,0.65)',
        configBg: 'rgba(255,215,0,0.08)',
        configText: '#FFD700',
        configArrow: '#DAA520',
        grabGradient: [['#DAA520', '#B8860B', '#8B6914'], ['#FFD700', '#FFC107', '#DAA520']],
        endedBg: 'rgba(255,215,0,0.06)',
        endedText: 'rgba(255,215,0,0.45)',
        reactionChip: 'rgba(255,215,0,0.1)',
        reactionCount: 'rgba(255,215,0,0.6)',
        popupGradient: ['#1C1C1C', '#0A0A0A'],
        popupTitle: '#FFD700',
        popupAccent: '#FFD700',
        popupBtn: ['#DAA520', '#8B6914'],
        shadowColor: '#DAA520',
        tierBadgeBg: 'rgba(218,165,32,0.2)',
        tierBadgeText: '#FFD700',
        glowColor: '#DAA520',
        cornerColor: '#FFD700',
        particleColors: ['#FFD700', '#DAA520', '#FFC107', '#FFE082', '#FFFFFF'],
    }),
};

/* ═══════════════════════════════════════════════════════════
 * 皮肤合成 & 查询
 * ═══════════════════════════════════════════════════════════ */

function mergeSkin(overrides: Partial<RedPacketSkin>): RedPacketSkin {
    return { ...DEFAULT_SKIN, ...overrides } as RedPacketSkin;
}

const SKIN_MAP: Record<string, RedPacketSkin> = {
    default: DEFAULT_SKIN,
    tg: mergeSkin(TG_OVERRIDES),
    rare_azure: mergeSkin(RARE_AZURE_OVERRIDES),
    legacy_jade: mergeSkin(LEGACY_JADE_OVERRIDES),
    unique_void: mergeSkin(UNIQUE_VOID_OVERRIDES),
    ancient_flame: mergeSkin(ANCIENT_FLAME_OVERRIDES),
    primal_aurora: mergeSkin(PRIMAL_AURORA_OVERRIDES),
    mythic_cosmos: mergeSkin(MYTHIC_COSMOS_OVERRIDES),
    luxury_noir: mergeSkin(LUXURY_NOIR_OVERRIDES),
};

/** 根据皮肤 ID 获取完整皮肤配置，未知 ID 回退 default */
export function getSkin(id?: string): RedPacketSkin {
    return SKIN_MAP[id ?? ''] ?? DEFAULT_SKIN;
}

// ── 皮肤颜色解析结果缓存：避免每次 useMemo 重算时创建 ~30 字段的新对象 ──
import type { ThemeColors } from '@/shared/styles/colors';
import type { SkinColors } from './types';

const _resolveCache = new Map<string, SkinColors>();

/** 带缓存的皮肤颜色解析，key = skinId:isDark */
export function getResolvedSkinColors(skinId: string | undefined, isDark: boolean, colors: ThemeColors): SkinColors {
    const key = `${skinId ?? ''}:${isDark ? 'd' : 'l'}`;
    const cached = _resolveCache.get(key);
    if (cached) return cached;
    const skin = getSkin(skinId);
    const result = skin.resolve(isDark, colors);
    _resolveCache.set(key, result);
    return result;
}

/** 主题切换时清空缓存 */
export function clearSkinColorCache(): void {
    _resolveCache.clear();
}
