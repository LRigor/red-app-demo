import { getRuntimeDefaultLocale } from '@/shared/consts/runtime_config';
import en from './en';
import id from './id';
import ja from './ja';
import th from './th';
import zh from './zh';
import zhTW from './zh_tw';

/** 语言代码遵循 BCP 47：zh-CN 简体、zh-TW 繁体，其他单语种用两位代码 */
export type Locale = 'zh-CN' | 'zh-TW' | 'en' | 'id' | 'th' | 'ja';

export type Translations = typeof zh;

/** 判断是否纯对象（不包括数组、null、Date 等） */
function isPlainObject(v: unknown): v is Record<string, any> {
    return typeof v === 'object' && v !== null && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
}

/** 深度合并：以 base 为底，overrides 同 key 覆盖；overrides 缺失的嵌套字段自动回退到 base */
function deepMerge<T extends Record<string, any>>(base: T, overrides: Record<string, any>): T {
    const out: Record<string, any> = { ...base };
    for (const k of Object.keys(overrides)) {
        const ov = overrides[k];
        const bv = (base as Record<string, any>)[k];
        out[k] = isPlainObject(bv) && isPlainObject(ov) ? deepMerge(bv, ov) : ov;
    }
    return out as T;
}

/** 以 zh 为基底深合并其他语言，缺失的任意层级 key 自动回退到中文 */
function withFallback(overrides: Record<string, any>): Translations {
    return deepMerge(zh as unknown as Record<string, any>, overrides) as Translations;
}

const redPacketCanvasLabOverrides: Record<Locale, Translations['redPacketCanvasLab']> = {
    'zh-CN': zh.redPacketCanvasLab,
    'zh-TW': {
        cardsUnit: '張卡片',
        canvasSectionTitle: 'Canvas 動效圖示',
        canvasSectionDesc: '用於紅包頁探索的裝飾性 Canvas 圖示。',
        convertedSectionTitle: 'SVG 轉 Canvas',
        convertedSectionDesc: '把原始紅包 SVG 圖示重繪成 Canvas，方便直接比對效果。',
        goal: '目標：比對目前圖示方向與 Canvas 重繪效果，再評估之後行動端是否更適合改用 Canvas 方案。',
        canvasIcons: [
            { title: '螢火蟲', desc: '閃爍漂浮', variant: 'firefly' },
            { title: '煙火', desc: '小型綻放', variant: 'small-fireworks' },
            { title: '流星', desc: '拖尾劃過', variant: 'shooting-star' },
            { title: '金幣', desc: '獎勵漂浮', variant: 'coins' },
            { title: '幸運四葉草', desc: '柔光發亮', variant: 'clover' },
            { title: '跳動紅包', desc: '可愛彈跳', variant: 'hongbao' },
            { title: '閃爍星星', desc: '星光微閃', variant: 'twinkle-stars' },
            { title: '愛心彈出', desc: '愛心綻放', variant: 'heart-pop' },
            { title: '彩帶碎片', desc: '慶祝噴發', variant: 'confetti' },
            { title: '金粉', desc: '金色粒子', variant: 'gold-dust' },
            { title: '禮盒', desc: '旋轉獎勵', variant: 'gift-box' },
            { title: '笑臉雲朵', desc: '輕柔飄動', variant: 'cloud' },
            { title: '燈籠', desc: '節慶搖擺', variant: 'lantern' },
            { title: '魔法陣', desc: '脈衝符文', variant: 'magic-circle' },
            { title: '泡泡', desc: '漂浮鼓動', variant: 'bubbles' },
            { title: '骰子', desc: '翻滾彈跳', variant: 'dice' },
            { title: '羽毛', desc: '輕柔飄落', variant: 'feather' },
            { title: '小火箭', desc: '點火升空', variant: 'rocket' },
            { title: '彩虹弧光', desc: '閃耀尾跡', variant: 'rainbow' },
            { title: '環形漣漪', desc: '發光波紋', variant: 'ring-ripple' },
            { title: '舞獅', desc: '眨眼彈動', variant: 'lion-dance' },
            { title: '金元寶', desc: '旋轉閃光', variant: 'sycee' },
            { title: '梅花', desc: '花瓣飄落', variant: 'plum-blossom' },
            { title: '熊貓', desc: '眨眼輕晃', variant: 'panda' },
            { title: '糖葫蘆', desc: '搖擺發亮', variant: 'tanghulu' },
            { title: '龍尾', desc: '可愛擺動', variant: 'dragon-tail' },
        ],
        convertedIcons: [
            { label: '二階 Canvas', kind: 'tier-2' },
            { label: '三階 Canvas', kind: 'tier-3' },
            { label: '四階 Canvas', kind: 'tier-4' },
            { label: '五階 Canvas', kind: 'tier-5' },
            { label: '六階 Canvas', kind: 'tier-6' },
            { label: '七階 Canvas', kind: 'tier-7' },
            { label: '八階 Canvas', kind: 'tier-8' },
            { label: '進行中狀態 Canvas', kind: 'status-live' },
            { label: '已結束狀態 Canvas', kind: 'status-ended' },
        ],
    },
    en: {
        cardsUnit: 'cards',
        canvasSectionTitle: 'Canvas Animation Icons',
        canvasSectionDesc: 'Requested decorative canvas icons for red-packet page exploration.',
        convertedSectionTitle: 'SVG Converted To Canvas',
        convertedSectionDesc: 'The original red-packet SVG icon set, redrawn in canvas and appended for direct comparison.',
        goal: 'Goal: compare the current SVG icon ideas with canvas renderings, then evaluate whether canvas feels better for future mobile replacement work.',
        canvasIcons: [
            { title: 'Fireflies', desc: 'sparkling drift', variant: 'firefly' },
            { title: 'Fireworks', desc: 'small burst', variant: 'small-fireworks' },
            { title: 'Shooting Star', desc: 'tail streak', variant: 'shooting-star' },
            { title: 'Coins', desc: 'reward float', variant: 'coins' },
            { title: 'Lucky Clover', desc: 'soft glow', variant: 'clover' },
            { title: 'Bouncing Red Packet', desc: 'cute hop', variant: 'hongbao' },
            { title: 'Twinkling Stars', desc: 'star shimmer', variant: 'twinkle-stars' },
            { title: 'Heart Pop', desc: 'love burst', variant: 'heart-pop' },
            { title: 'Confetti', desc: 'celebration burst', variant: 'confetti' },
            { title: 'Gold Dust', desc: 'spark particles', variant: 'gold-dust' },
            { title: 'Gift Box', desc: 'rotating reward', variant: 'gift-box' },
            { title: 'Smiling Cloud', desc: 'gentle drift', variant: 'cloud' },
            { title: 'Lantern', desc: 'festival swing', variant: 'lantern' },
            { title: 'Magic Circle', desc: 'pulse rune', variant: 'magic-circle' },
            { title: 'Bubbles', desc: 'floating pop', variant: 'bubbles' },
            { title: 'Dice', desc: 'roll bounce', variant: 'dice' },
            { title: 'Feather', desc: 'soft drift', variant: 'feather' },
            { title: 'Tiny Rocket', desc: 'launch spark', variant: 'rocket' },
            { title: 'Rainbow Arc', desc: 'shimmer trail', variant: 'rainbow' },
            { title: 'Ring Ripple', desc: 'glow wave', variant: 'ring-ripple' },
            { title: 'Lion Dance', desc: 'blink + bounce', variant: 'lion-dance' },
            { title: 'Gold Ingot', desc: 'spin + sparkle', variant: 'sycee' },
            { title: 'Plum Blossom', desc: 'petals falling', variant: 'plum-blossom' },
            { title: 'Panda', desc: 'blink + bob vibe', variant: 'panda' },
            { title: 'Tanghulu', desc: 'wobble + shine', variant: 'tanghulu' },
            { title: 'Dragon Tail', desc: 'cute wag', variant: 'dragon-tail' },
        ],
        convertedIcons: [
            { label: 'Tier 2 Canvas', kind: 'tier-2' },
            { label: 'Tier 3 Canvas', kind: 'tier-3' },
            { label: 'Tier 4 Canvas', kind: 'tier-4' },
            { label: 'Tier 5 Canvas', kind: 'tier-5' },
            { label: 'Tier 6 Canvas', kind: 'tier-6' },
            { label: 'Tier 7 Canvas', kind: 'tier-7' },
            { label: 'Tier 8 Canvas', kind: 'tier-8' },
            { label: 'Status Live Canvas', kind: 'status-live' },
            { label: 'Status Ended Canvas', kind: 'status-ended' },
        ],
    },
    id: {
        cardsUnit: 'kartu',
        canvasSectionTitle: 'Ikon Animasi Canvas',
        canvasSectionDesc: 'Ikon dekoratif berbasis Canvas untuk eksplorasi halaman red packet.',
        convertedSectionTitle: 'SVG Diubah ke Canvas',
        convertedSectionDesc: 'Set ikon SVG red packet asli digambar ulang dengan Canvas agar bisa dibandingkan langsung.',
        goal: 'Tujuan: bandingkan arah ikon saat ini dengan versi Canvas, lalu nilai apakah Canvas lebih cocok untuk penggantian di mobile.',
        canvasIcons: [
            { title: 'Kunang-kunang', desc: 'melayang berkilau', variant: 'firefly' },
            { title: 'Kembang api', desc: 'ledakan kecil', variant: 'small-fireworks' },
            { title: 'Bintang jatuh', desc: 'jejak ekor', variant: 'shooting-star' },
            { title: 'Koin', desc: 'hadiah melayang', variant: 'coins' },
            { title: 'Semanggi keberuntungan', desc: 'cahaya lembut', variant: 'clover' },
            { title: 'Amplop merah memantul', desc: 'lompatan lucu', variant: 'hongbao' },
            { title: 'Bintang berkelip', desc: 'kilau bintang', variant: 'twinkle-stars' },
            { title: 'Ledakan hati', desc: 'burst cinta', variant: 'heart-pop' },
            { title: 'Konfeti', desc: 'ledakan perayaan', variant: 'confetti' },
            { title: 'Debu emas', desc: 'partikel berkilau', variant: 'gold-dust' },
            { title: 'Kotak hadiah', desc: 'hadiah berputar', variant: 'gift-box' },
            { title: 'Awan tersenyum', desc: 'drift lembut', variant: 'cloud' },
            { title: 'Lentera', desc: 'ayunan festival', variant: 'lantern' },
            { title: 'Lingkaran sihir', desc: 'denyut rune', variant: 'magic-circle' },
            { title: 'Gelembung', desc: 'pop mengambang', variant: 'bubbles' },
            { title: 'Dadu', desc: 'guling memantul', variant: 'dice' },
            { title: 'Bulu', desc: 'melayang lembut', variant: 'feather' },
            { title: 'Roket kecil', desc: 'peluncuran berkilau', variant: 'rocket' },
            { title: 'Lengkung pelangi', desc: 'jejak berpendar', variant: 'rainbow' },
            { title: 'Riak cincin', desc: 'gelombang cahaya', variant: 'ring-ripple' },
            { title: 'Tarian singa', desc: 'kedip + memantul', variant: 'lion-dance' },
            { title: 'Yuanbao emas', desc: 'putar + berkilau', variant: 'sycee' },
            { title: 'Bunga plum', desc: 'kelopak jatuh', variant: 'plum-blossom' },
            { title: 'Panda', desc: 'kedip + bob lembut', variant: 'panda' },
            { title: 'Tanghulu', desc: 'goyang + mengilap', variant: 'tanghulu' },
            { title: 'Ekor naga', desc: 'goyang lucu', variant: 'dragon-tail' },
        ],
        convertedIcons: [
            { label: 'Tier 2 Canvas', kind: 'tier-2' },
            { label: 'Tier 3 Canvas', kind: 'tier-3' },
            { label: 'Tier 4 Canvas', kind: 'tier-4' },
            { label: 'Tier 5 Canvas', kind: 'tier-5' },
            { label: 'Tier 6 Canvas', kind: 'tier-6' },
            { label: 'Tier 7 Canvas', kind: 'tier-7' },
            { label: 'Tier 8 Canvas', kind: 'tier-8' },
            { label: 'Status Live Canvas', kind: 'status-live' },
            { label: 'Status Ended Canvas', kind: 'status-ended' },
        ],
    },
    th: {
        cardsUnit: 'การ์ด',
        canvasSectionTitle: 'ไอคอนแอนิเมชัน Canvas',
        canvasSectionDesc: 'ชุดไอคอนตกแต่งแบบ Canvas สำหรับทดลองบนหน้าซองแดง',
        convertedSectionTitle: 'แปลง SVG เป็น Canvas',
        convertedSectionDesc: 'วาดไอคอน SVG เดิมของซองแดงใหม่ด้วย Canvas เพื่อเทียบกันได้ตรง ๆ',
        goal: 'เป้าหมาย: เปรียบเทียบแนวทางไอคอนปัจจุบันกับเวอร์ชัน Canvas แล้วค่อยประเมินว่ามือถือควรเปลี่ยนไปใช้ Canvas หรือไม่',
        canvasIcons: [
            { title: 'หิ่งห้อย', desc: 'ลอยระยิบระยับ', variant: 'firefly' },
            { title: 'ดอกไม้ไฟ', desc: 'ระเบิดเล็ก ๆ', variant: 'small-fireworks' },
            { title: 'ดาวตก', desc: 'หางพาดยาว', variant: 'shooting-star' },
            { title: 'เหรียญ', desc: 'รางวัลลอยขึ้น', variant: 'coins' },
            { title: 'โคลเวอร์นำโชค', desc: 'เรืองแสงนุ่ม ๆ', variant: 'clover' },
            { title: 'อั่งเปากระดอน', desc: 'เด้งน่ารัก', variant: 'hongbao' },
            { title: 'ดาววิบวับ', desc: 'ประกายดาว', variant: 'twinkle-stars' },
            { title: 'หัวใจป๊อป', desc: 'หัวใจแตกตัว', variant: 'heart-pop' },
            { title: 'คอนเฟตตี', desc: 'ระเบิดฉลอง', variant: 'confetti' },
            { title: 'ผงทอง', desc: 'อนุภาคประกาย', variant: 'gold-dust' },
            { title: 'กล่องของขวัญ', desc: 'รางวัลหมุนได้', variant: 'gift-box' },
            { title: 'เมฆยิ้ม', desc: 'ลอยเบา ๆ', variant: 'cloud' },
            { title: 'โคมไฟ', desc: 'แกว่งแบบเทศกาล', variant: 'lantern' },
            { title: 'วงเวท', desc: 'รูนเต้นเป็นจังหวะ', variant: 'magic-circle' },
            { title: 'ฟองอากาศ', desc: 'ลอยพองนุ่ม', variant: 'bubbles' },
            { title: 'ลูกเต๋า', desc: 'กลิ้งเด้ง', variant: 'dice' },
            { title: 'ขนนก', desc: 'ลอยพลิ้ว', variant: 'feather' },
            { title: 'จรวดจิ๋ว', desc: 'จุดไฟพุ่งขึ้น', variant: 'rocket' },
            { title: 'โค้งสายรุ้ง', desc: 'หางแสงระยิบ', variant: 'rainbow' },
            { title: 'ระลอกวงแหวน', desc: 'คลื่นเรืองแสง', variant: 'ring-ripple' },
            { title: 'สิงโตเชิด', desc: 'กะพริบตาเด้ง', variant: 'lion-dance' },
            { title: 'หยวนเป่า', desc: 'หมุนพร้อมประกาย', variant: 'sycee' },
            { title: 'ดอกเหมย', desc: 'กลีบลอยลง', variant: 'plum-blossom' },
            { title: 'แพนด้า', desc: 'กะพริบตาพร้อมโยก', variant: 'panda' },
            { title: 'ถังหูลู่', desc: 'โยกและเงาวาว', variant: 'tanghulu' },
            { title: 'หางมังกร', desc: 'แกว่งน่ารัก', variant: 'dragon-tail' },
        ],
        convertedIcons: [
            { label: 'Tier 2 Canvas', kind: 'tier-2' },
            { label: 'Tier 3 Canvas', kind: 'tier-3' },
            { label: 'Tier 4 Canvas', kind: 'tier-4' },
            { label: 'Tier 5 Canvas', kind: 'tier-5' },
            { label: 'Tier 6 Canvas', kind: 'tier-6' },
            { label: 'Tier 7 Canvas', kind: 'tier-7' },
            { label: 'Tier 8 Canvas', kind: 'tier-8' },
            { label: 'Status Live Canvas', kind: 'status-live' },
            { label: 'Status Ended Canvas', kind: 'status-ended' },
        ],
    },
    ja: {
        cardsUnit: '枚のカード',
        canvasSectionTitle: 'Canvas アニメアイコン',
        canvasSectionDesc: '赤包ページ検討用の装飾 Canvas アイコンです。',
        convertedSectionTitle: 'SVG から Canvas へ',
        convertedSectionDesc: '元の赤包 SVG アイコンを Canvas で描き直し、直接比較しやすくしています。',
        goal: '目的: 現在のアイコン案と Canvas 描画版を比較し、今後モバイルで Canvas 置き換えが適切かを判断することです。',
        canvasIcons: [
            { title: 'ホタル', desc: 'きらめき漂う', variant: 'firefly' },
            { title: '花火', desc: '小さく弾ける', variant: 'small-fireworks' },
            { title: '流れ星', desc: '尾を引く光', variant: 'shooting-star' },
            { title: 'コイン', desc: '報酬が浮かぶ', variant: 'coins' },
            { title: '幸運のクローバー', desc: 'やわらかく発光', variant: 'clover' },
            { title: '跳ねる紅包', desc: 'かわいくジャンプ', variant: 'hongbao' },
            { title: 'きらめく星', desc: '星のまたたき', variant: 'twinkle-stars' },
            { title: 'ハートポップ', desc: 'ハートが弾ける', variant: 'heart-pop' },
            { title: '紙吹雪', desc: '祝福のバースト', variant: 'confetti' },
            { title: '金の粉', desc: 'きらめく粒子', variant: 'gold-dust' },
            { title: 'ギフトボックス', desc: '回るご褒美', variant: 'gift-box' },
            { title: 'にこにこ雲', desc: 'ゆったり漂う', variant: 'cloud' },
            { title: '提灯', desc: '祭りの揺れ', variant: 'lantern' },
            { title: '魔法陣', desc: '脈動ルーン', variant: 'magic-circle' },
            { title: '泡', desc: 'ふわっと弾む', variant: 'bubbles' },
            { title: 'サイコロ', desc: '転がって跳ねる', variant: 'dice' },
            { title: '羽根', desc: 'やさしく漂う', variant: 'feather' },
            { title: '小さなロケット', desc: '点火して発進', variant: 'rocket' },
            { title: '虹の弧', desc: 'きらめく軌跡', variant: 'rainbow' },
            { title: 'リング波紋', desc: '光るウェーブ', variant: 'ring-ripple' },
            { title: '獅子舞', desc: '瞬きして弾む', variant: 'lion-dance' },
            { title: '金元宝', desc: '回ってきらめく', variant: 'sycee' },
            { title: '梅の花', desc: '花びらが舞う', variant: 'plum-blossom' },
            { title: 'パンダ', desc: '瞬きして揺れる', variant: 'panda' },
            { title: 'タンフールー', desc: '揺れてつやめく', variant: 'tanghulu' },
            { title: '龍のしっぽ', desc: 'かわいく揺れる', variant: 'dragon-tail' },
        ],
        convertedIcons: [
            { label: 'Tier 2 Canvas', kind: 'tier-2' },
            { label: 'Tier 3 Canvas', kind: 'tier-3' },
            { label: 'Tier 4 Canvas', kind: 'tier-4' },
            { label: 'Tier 5 Canvas', kind: 'tier-5' },
            { label: 'Tier 6 Canvas', kind: 'tier-6' },
            { label: 'Tier 7 Canvas', kind: 'tier-7' },
            { label: 'Tier 8 Canvas', kind: 'tier-8' },
            { label: 'Status Live Canvas', kind: 'status-live' },
            { label: 'Status Ended Canvas', kind: 'status-ended' },
        ],
    },
};

function withLocaleExtras(locale: Locale, overrides: Record<string, any>): Translations {
    const merged = withFallback(overrides) as unknown as Record<string, any>;
    return deepMerge(merged, { redPacketCanvasLab: redPacketCanvasLabOverrides[locale] }) as Translations;
}

export const locales: Record<Locale, { label: string; flag: string; translations: Translations }> = {
    id: { label: 'Bahasa Indonesia', flag: '🇮🇩', translations: withLocaleExtras('id', id) },
    en: { label: 'English', flag: '🇺🇸', translations: withLocaleExtras('en', en) },
    ja: { label: '日本語', flag: '🇯🇵', translations: withLocaleExtras('ja', ja) },
    th: { label: 'ภาษาไทย', flag: '🇹🇭', translations: withLocaleExtras('th', th) },
    'zh-CN': { label: '简体中文', flag: '🇨🇳', translations: withLocaleExtras('zh-CN', {}) },
    'zh-TW': { label: '繁體中文', flag: '🇭🇰', translations: withLocaleExtras('zh-TW', zhTW) },
};

export const defaultLocale: Locale = (getRuntimeDefaultLocale() as Locale)
  || (process.env.EXPO_PUBLIC_DEFAULT_LOCALE as Locale)
  || 'zh-CN';

/** 老 locale 值兼容映射（首启时会做一次 storage 迁移） */
export const LEGACY_LOCALE_MAP: Record<string, Locale> = {
    zh: 'zh-CN',
    zhTW: 'zh-TW',
};

/**
 * 将任意 BCP 47 语言标签（如 `id-ID` / `zh-Hans-CN` / `zh-Hant-HK` / `en-US`）规范化匹配到项目支持的 Locale。
 * 匹配不上时返回 undefined（由调用方决定是否回退 defaultLocale），便于落地页区分「URL 显式指定」与「需要推断」两种来源。
 */
export function resolveLocaleFromTag(tag: string | null | undefined): Locale | undefined {
    if (!tag) return undefined;
    const raw = String(tag).trim();
    if (!raw) return undefined;
    if (raw in locales) return raw as Locale;
    if (raw in LEGACY_LOCALE_MAP) return LEGACY_LOCALE_MAP[raw];
    const lower = raw.toLowerCase().replace(/_/g, '-');
    const parts = lower.split('-');
    const primary = parts[0];
    if (primary === 'zh') {
        // 中文按 script + region 区分简/繁
        const isTraditional = parts.includes('hant') || ['tw', 'hk', 'mo'].includes(parts[parts.length - 1]);
        return isTraditional ? 'zh-TW' : 'zh-CN';
    }
    if (primary === 'id' || primary === 'in') return 'id'; // 旧标准 in 也算印尼语
    if (primary === 'en') return 'en';
    if (primary === 'ja') return 'ja';
    if (primary === 'th') return 'th';
    return undefined;
}

/**
 * 推断访问者当前设备/浏览器语言并匹配到项目支持的 Locale，匹配不上回退 defaultLocale。
 * 仅供落地页这类「无登录态、未持久化用户语言」的场景使用；登录后请走 `useLanguage()`。
 */
export function detectDeviceLocale(): Locale {
    if (typeof navigator !== 'undefined') {
        const candidates: string[] = [];
        const langs = (navigator as any).languages;
        if (Array.isArray(langs)) candidates.push(...langs);
        if (navigator.language) candidates.push(navigator.language);
        for (const tag of candidates) {
            const matched = resolveLocaleFromTag(tag);
            if (matched) return matched;
        }
    }
    if (typeof Intl !== 'undefined') {
        try {
            const tag = Intl.DateTimeFormat().resolvedOptions().locale;
            const matched = resolveLocaleFromTag(tag);
            if (matched) return matched;
        } catch { /* ignore */ }
    }
    return defaultLocale;
}
