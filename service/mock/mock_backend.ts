import * as API from '@/shared/consts/api_paths';
import { CHANNEL_ASSETS } from '@/shared/consts/channel_assets';
import { HOT_GAMES } from '@/shared/consts/hot_games';
import { buildMockDataUri } from '@/shared/utility/xasset/mock_data_uri';
import { getLang } from '@/service/lang_store';

type AnyRecord = Record<string, unknown>;
type MockLocale = 'zh-CN' | 'zh-TW' | 'en' | 'id' | 'th' | 'ja';

function image(label: string, color?: string): string {
  return buildMockDataUri(label, color);
}

function ok(value: unknown): Promise<unknown> {
  return Promise.resolve(value);
}

function pageFromParams(params?: AnyRecord): number {
  const raw = params?.page;
  return Number(raw ?? 1) || 1;
}

function sizeFromParams(params: AnyRecord | undefined, fallback: number): number {
  const raw = params?.size;
  return Number(raw ?? fallback) || fallback;
}

function paginate<T>(list: T[], params?: AnyRecord, fallback = 20): { list: T[]; total: number } {
  const page = Math.max(1, pageFromParams(params));
  const size = Math.max(1, sizeFromParams(params, fallback));
  const start = (page - 1) * size;
  return { list: list.slice(start, start + size), total: list.length };
}

function mockLocale(): MockLocale {
  const lang = getLang();
  if (lang === 'zh-TW' || lang === 'en' || lang === 'id' || lang === 'th' || lang === 'ja') return lang;
  return 'zh-CN';
}

const mockText = {
  'zh-CN': {
    names: ['早安小队', '旅行笔记', '零食俱乐部', '自习室', '城市漫步', '游戏之夜', '电影俱乐部', '夜市集合', '照片合集', '周末俱乐部'],
    descriptions: ['每日签到与更新', '周末计划和旅行', '美食照片与夜宵', '一起学习，保持专注', '城市照片和值得去的地方', '比赛、比分和精彩瞬间', '推荐与影评', '深夜聚会和发现', '所有精彩照片集中地', '下个假期的计划'],
    lastTexts: ['已发布房间日程和奖励窗口。', '我置顶了酒店和火车选项。', '夜宵订单已经整理好了。', '我上传了大纲和笔记。', '今天河边日落刚刚好。', '再来一局，然后提现。', '结尾其实挺稳的。', '已发送摊位列表和美食地图。', '上传了今晚散步的新照片。', '明天午饭后再决定吧。'],
    packet: '礼包',
    exclusive: '专属礼包',
    lucky: '幸运礼包',
    packetDesc: '专属频道礼包',
    luckyDesc: '第二个礼包，领取池更小。',
    remark: '由房间活跃观众领取',
    historyRemark: '房间历史记录在下方可见',
    claim: '领取礼包',
    open: '打开礼包',
    history: '查看记录',
    done: '查看结果',
  },
  'zh-TW': {
    names: ['早安小隊', '旅行筆記', '零食俱樂部', '自習室', '城市漫步', '遊戲之夜', '電影俱樂部', '夜市集合', '照片合集', '週末俱樂部'],
    descriptions: ['每日簽到與更新', '週末計劃和旅行', '美食照片與宵夜', '一起學習，保持專注', '城市照片和值得去的地方', '比賽、比分和精彩瞬間', '推薦與影評', '深夜聚會和發現', '所有精彩照片集中地', '下個假期的計劃'],
    lastTexts: ['已發布房間日程和獎勵窗口。', '我置頂了飯店和火車選項。', '宵夜訂單已經整理好了。', '我上傳了大綱和筆記。', '今天河邊日落剛剛好。', '再來一局，然後提現。', '結尾其實挺穩的。', '已發送攤位列表和美食地圖。', '上傳了今晚散步的新照片。', '明天午飯後再決定吧。'],
    packet: '禮包',
    exclusive: '專屬禮包',
    lucky: '幸運禮包',
    packetDesc: '專屬頻道禮包',
    luckyDesc: '第二個禮包，領取池更小。',
    remark: '由房間活躍觀眾領取',
    historyRemark: '房間歷史記錄在下方可見',
    claim: '領取禮包',
    open: '打開禮包',
    history: '查看記錄',
    done: '查看結果',
  },
  en: {
    names: ['Morning Crew', 'Travel Notes', 'Snack Club', 'Study Room', 'City Walks', 'Game Night', 'Movie Club', 'Night Market', 'Photo Dump', 'Weekend Club'],
    descriptions: ['Daily check-in and updates', 'Weekend plans and trips', 'Food pics and midnight snacks', 'Study together, stay focused', 'Urban photos and places to visit', 'Matches, scores, and highlights', 'Recommendations and reviews', 'Late night hangs and finds', 'All the best shots in one place', 'Plans for the next break'],
    lastTexts: ['Posted the room schedule and bonus window.', 'I pinned the hotel and train options.', 'Late-night orders are in if anyone wants one.', 'I uploaded the outline and notes.', 'Sunset hit the river walk perfectly today.', 'One more round and then we cash out.', 'The ending actually landed pretty well.', 'Sent the stall list and the food map.', 'Uploaded the new set from tonight’s walk.', 'Let’s decide after lunch tomorrow.'],
    packet: 'packet',
    exclusive: 'exclusive red packet',
    lucky: 'lucky packet',
    packetDesc: 'exclusive red packet',
    luckyDesc: 'Second packet with a smaller claim pool.',
    remark: 'Claimed by active viewers in the room',
    historyRemark: 'Room history is visible below',
    claim: 'Claim packet',
    open: 'Open packet',
    history: 'View records',
    done: 'See records',
  },
  id: {
    names: ['Kru Pagi', 'Catatan Travel', 'Klub Camilan', 'Ruang Belajar', 'Jalan Kota', 'Malam Game', 'Klub Film', 'Pasar Malam', 'Kumpulan Foto', 'Klub Akhir Pekan'],
    descriptions: ['Check-in harian dan update', 'Rencana akhir pekan dan perjalanan', 'Foto makanan dan camilan malam', 'Belajar bersama, tetap fokus', 'Foto kota dan tempat menarik', 'Pertandingan, skor, dan sorotan', 'Rekomendasi dan ulasan', 'Kumpul malam dan temuan seru', 'Foto terbaik dalam satu tempat', 'Rencana liburan berikutnya'],
    lastTexts: ['Jadwal ruang dan waktu bonus sudah diposting.', 'Hotel dan opsi kereta sudah disematkan.', 'Pesanan malam sudah siap kalau ada yang mau.', 'Outline dan catatan sudah diunggah.', 'Senja di tepi sungai indah sekali hari ini.', 'Satu ronde lagi lalu cash out.', 'Endingnya ternyata cukup bagus.', 'Daftar stan dan peta makanan sudah dikirim.', 'Set foto baru dari jalan malam sudah diunggah.', 'Kita putuskan setelah makan siang besok.'],
    packet: 'paket',
    exclusive: 'paket eksklusif',
    lucky: 'paket hoki',
    packetDesc: 'paket eksklusif channel',
    luckyDesc: 'Paket kedua dengan pool klaim lebih kecil.',
    remark: 'Diklaim oleh penonton aktif di ruang',
    historyRemark: 'Riwayat ruang terlihat di bawah',
    claim: 'Klaim paket',
    open: 'Buka paket',
    history: 'Lihat riwayat',
    done: 'Lihat hasil',
  },
  th: {
    names: ['ทีมยามเช้า', 'บันทึกท่องเที่ยว', 'คลับของว่าง', 'ห้องอ่านหนังสือ', 'เดินในเมือง', 'คืนเล่นเกม', 'คลับหนัง', 'ตลาดกลางคืน', 'รวมรูปภาพ', 'คลับสุดสัปดาห์'],
    descriptions: ['เช็กอินและอัปเดตรายวัน', 'แผนสุดสัปดาห์และทริป', 'รูปอาหารและของกินดึก', 'เรียนด้วยกันและมีสมาธิ', 'รูปเมืองและที่น่าไป', 'แมตช์ คะแนน และไฮไลต์', 'คำแนะนำและรีวิว', 'นัดดึกและของน่าสนใจ', 'รวมรูปที่ดีที่สุดไว้ที่เดียว', 'แผนสำหรับวันหยุดถัดไป'],
    lastTexts: ['โพสต์ตารางห้องและช่วงโบนัสแล้ว', 'ปักหมุดโรงแรมและตัวเลือกรถไฟแล้ว', 'ออเดอร์รอบดึกพร้อมแล้วถ้าใครต้องการ', 'อัปโหลดโครงร่างและโน้ตแล้ว', 'พระอาทิตย์ตกริมแม่น้ำสวยมากวันนี้', 'อีกตาหนึ่งแล้วค่อยถอนเงิน', 'ตอนจบออกมาดีจริง ๆ', 'ส่งรายชื่อร้านและแผนที่อาหารแล้ว', 'อัปโหลดชุดรูปใหม่จากการเดินคืนนี้แล้ว', 'ค่อยตัดสินใจหลังมื้อกลางวันพรุ่งนี้'],
    packet: 'แพ็กเก็ต',
    exclusive: 'แพ็กเก็ตพิเศษ',
    lucky: 'แพ็กเก็ตโชคดี',
    packetDesc: 'แพ็กเก็ตพิเศษของช่อง',
    luckyDesc: 'แพ็กเก็ตที่สองพร้อมพูลรับที่เล็กกว่า',
    remark: 'รับโดยผู้ชมที่ใช้งานในห้อง',
    historyRemark: 'ประวัติห้องดูได้ด้านล่าง',
    claim: 'รับแพ็กเก็ต',
    open: 'เปิดแพ็กเก็ต',
    history: 'ดูประวัติ',
    done: 'ดูผลลัพธ์',
  },
  ja: {
    names: ['朝のチーム', '旅行ノート', 'スナック部', '自習室', '街歩き', 'ゲームナイト', '映画クラブ', 'ナイトマーケット', '写真まとめ', '週末クラブ'],
    descriptions: ['毎日のチェックインと更新', '週末の予定と旅行', '食べ物写真と夜食', '一緒に勉強して集中', '街の写真と行きたい場所', '試合、スコア、ハイライト', 'おすすめとレビュー', '深夜の集まりと発見', 'ベストショットをまとめて', '次の休みの予定'],
    lastTexts: ['ルーム予定とボーナス時間を投稿しました。', 'ホテルと電車の候補を固定しました。', '夜食の注文、欲しい人はどうぞ。', 'アウトラインとノートをアップしました。', '今日の川沿いの夕日が完璧でした。', 'もう一戦してから出金しよう。', 'ラストはかなり良かったです。', '屋台リストとフードマップを送りました。', '今夜の散歩写真をアップしました。', '明日の昼食後に決めましょう。'],
    packet: 'パケット',
    exclusive: '限定パケット',
    lucky: 'ラッキーパケット',
    packetDesc: 'チャンネル限定パケット',
    luckyDesc: '受け取り枠が少ない2つ目のパケットです。',
    remark: 'ルームのアクティブ視聴者が受け取り',
    historyRemark: 'ルーム履歴は下に表示されます',
    claim: 'パケットを受け取る',
    open: 'パケットを開く',
    history: '記録を見る',
    done: '結果を見る',
  },
} satisfies Record<MockLocale, Record<string, string | string[]>>;

function makeDate(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - offsetDays);
  return date.toISOString();
}

const rankNames = ['Alya', 'Mina', 'Rin', 'Lumi', 'Ken', 'Naya', 'Zed', 'Sora', 'Yui', 'Omar'];

function makePacketRank(channelId: number, seed: number, firstName: string, baseAmount: number, startMinute = 0) {
  return Array.from({ length: 10 }, (_, index) => {
    const rank = index + 1;
    const amount = Math.max(18, baseAmount - index * (13 + (seed % 4)) + ((channelId + index) % 7) * 3);
    const minute = startMinute + Math.floor(index / 3);
    const second = (index * 8 + seed * 3) % 60;

    return {
      rank,
      uid: 10000 + channelId * 100 + seed * 20 + rank,
      nickname: index === 0 ? firstName : rankNames[(seed + index) % rankNames.length],
      amount,
      grabbedAt: `12:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`,
    };
  });
}

const mockUser = {
  id: 10001,
  username: 'mockuser',
  nickname: 'Mock User',
  avatar: '/profile.png',
  bio: 'Offline mock profile',
  email: 'mock@example.com',
  source: 'mock.red-app',
  regType: 'device',
  channel: 'mock-channel',
  adSource: 'none',
  hasPhone: true,
  hasPassword: true,
  queryParams: '',
};

const mockPlatforms = HOT_GAMES.map((game, index) => ({
  id: index + 1,
  ns: 2015 + index,
  name: game.name,
  icon: game.icon,
  banner: game.image,
  description: game.desc,
  url: game.link,
  h5Url: game.link,
  apkUrl: '',
  phonePrefix: '+62',
  screenLayout: 'portrait' as const,
}));

const mockBindings = {
  list: [
    {
      ns: 2015,
      platformName: HOT_GAMES[0]?.name ?? 'Mock Game',
      platformIcon: HOT_GAMES[0]?.icon ?? image('MC', '#f43f5e'),
      phone: '081234567890',
      gameId: 'G-10001',
      nickname: 'Mock User',
      vipLevel: 3,
      bound: true,
      bindRewardHint: 'Mock bind reward',
    },
  ],
  bindRewardHint: 'Mock bind reward',
};

const mockActivities = [
  {
    id: 1001,
    ns: 1,
    no: 100,
    name: 'Mock Recharge',
    icon: image('MR', '#f59e0b'),
    cover: image('10', '#111827'),
    description: 'Mock main activity.',
    type: 1,
    status: 1,
    startAt: makeDate(10),
    endAt: null,
    participantCount: 1288,
    totalClaimCount: 223,
  },
  {
    id: 1002,
    ns: 1,
    no: 105,
    name: 'Mock Wheel',
    icon: image('MW', '#8b5cf6'),
    cover: image('15', '#111827'),
    description: 'Mock wheel activity.',
    type: 1,
    status: 1,
    startAt: makeDate(12),
    endAt: null,
    participantCount: 886,
    totalClaimCount: 191,
  },
];

let mockWalletInfo = {
  balance: 0,
  idr: 0,
  totalTopUp: 1250000,
  totalWithdraw: 240000,
  freeze: 0,
  danaBalance: 18,
  danaWithdrawableAmount: 96000,
  danaCouponAmounts: [32000, 32000, 32000],
  idrWithdrawThreshold: 50000,
  idrChannels: [
    {
      key: 'dana',
      label: 'DANA',
      minAmount: 50000,
      maxAmount: 0,
      accountPlaceholder: '0812xxxxxxx',
      accountHint: 'Mock channel',
      icon: image('DN', '#0ea5e9'),
    },
  ],
};

const mockChatCards = CHANNEL_ASSETS.map((asset, index) => ({
  id: index + 1,
  name: asset.name,
  icon: asset.uri,
  type: index % 2 === 0 ? 1 : 2,
  peerType: index % 2 === 0 ? 1 : 2,
  description: `${asset.name} reward channel`,
  unreadCount: [4, 1, 8, 0, 2, 5, 0, 3, 11][index % 9] ?? 0,
  pinned: index === 0,
  muted: index === 4,
  channelType: index % 2 === 0 ? 1 : 2,
  sort: index + 1,
  from: rankNames[index % rankNames.length] ?? 'Admin',
  lastText: `${asset.name} posted a new red packet.`,
  views: 12 + index * 5,
  reactions: index % 3 === 0 ? [{ emoji: '👍', count: 2 + index }] : [],
}));

const mockChannelList = mockChatCards.map((chat, index) => {
  return {
    id: chat.id,
    name: chat.name,
    type: chat.type,
    cfChannel: `mock:chat:${chat.id}`,
    icon: chat.icon,
    description: chat.description,
    ns: 2015,
    platformSlug: 'mock-casino',
    sort: chat.sort,
    createdAt: makeDate(index + 3),
    lastMsg: {
      type: 1,
      cid: chat.id,
      pts: 100 - index,
      from: chat.from,
      data: { text: chat.lastText, avatar: chat.icon },
      views: chat.views,
      reactions: chat.reactions,
      ts: Date.now() - index * 60_000,
    },
    config: chat.type === 1 ? JSON.stringify({ show_guide: true, game_url: { h5: '', android: '' } }) : null,
  };
});

const mockDialogList = mockChannelList.map((channel, index) => ({
  peerType: mockChatCards[index]!.peerType,
  peerId: channel.id,
  name: channel.name,
  icon: channel.icon,
  cfChannel: channel.cfChannel,
  pinned: mockChatCards[index]!.pinned,
  muted: mockChatCards[index]!.muted,
  unreadCount: mockChatCards[index]!.unreadCount,
  lastMsg: channel.lastMsg,
  channelType: mockChatCards[index]!.channelType,
  ns: channel.ns,
  description: channel.description,
  sort: channel.sort,
}));

export function appendMockAdminMessage(channelId: number, text: string, from = 'Admin Cute') {
  return appendMockAdminPacket(channelId, text, from);
}

export function appendMockAdminPacket(channelId: number, title: string, from = 'Admin Cute') {
  const channel = mockChannelList.find((item) => item.id === channelId);
  if (!channel || !title.trim()) return null;

  const nextPts = mockChannelPackets
    .filter((item) => item.cid === channelId)
    .reduce((max, item) => Math.max(max, item.pts), 1000) + 1;
  const cleanTitle = title.trim();
  const message: any = {
    id: nextPts,
    type: 10,
    cid: channelId,
    pts: nextPts,
    from,
    data: {
      red_id: 8000 + channelId * 10 + nextPts,
      title: cleanTitle,
      description: `${cleanTitle} • cute demo packet`,
      remark: 'Tap to grab the packet',
      total_count: 16,
      claimed_count: 10,
      status: 0,
      skin: 'mythic_cosmos',
      rank: makePacketRank(channelId, nextPts % 17, from, 288, 0),
      config: {
        images: packetImageSet('mythic', channelId),
        start_btns: [[{ text: 'Grab now', url: '/mock/grab' }]],
        end_btns: [[{ text: 'See records', url: '/mock/done' }]],
      },
    },
    views: 12,
    reactions: [{ emoji: '✨', count: 2 }],
    ts: Date.now(),
  };

  mockChannelPackets.push(message as any);
  (channel as any).lastMsg = message;

  const dialog = mockDialogList.find((item) => item.peerId === channelId);
  if (dialog) {
    (dialog as any).lastMsg = message;
    (dialog as any).name = channel.name;
    (dialog as any).icon = channel.icon;
  }

  const card = mockChatCards.find((item) => item.id === channelId);
  if (card) {
    (card as any).from = from;
    (card as any).lastText = cleanTitle;
    (card as any).views += 1;
  }

  return {
    message,
    dialog: dialog ? localizeDialog({ ...dialog }) : null,
    list: mockDialogList.map((item) => localizeDialog({ ...item, lastMsg: item.lastMsg ? { ...item.lastMsg } : null })),
  };
}

const mockPacketImages = {
  classicTiger: '/games/1.png',
  classicLantern: '/games/2.png',
  defaultGarden: '/games/3.png',
  ancientFlame: '/games/4.png',
  mythicCosmos: '/games/5.png',
  mythicPanel: '/games/panel_4.webp',
};

function packetImageSet(kind: 'default' | 'ancient' | 'mythic', seed = 0): string[] {
  if (kind === 'ancient') {
    return [mockPacketImages.ancientFlame, mockPacketImages.classicTiger, mockPacketImages.classicLantern];
  }

  if (kind === 'mythic') {
    const cosmos = seed % 2 === 0
      ? [mockPacketImages.mythicCosmos, mockPacketImages.mythicPanel]
      : [mockPacketImages.mythicPanel, mockPacketImages.mythicCosmos];
    return [...cosmos, mockPacketImages.classicLantern];
  }

  return [mockPacketImages.defaultGarden, mockPacketImages.classicTiger, mockPacketImages.classicLantern];
}

const mockChannelPackets = mockChatCards.flatMap((chat, index) => {
  const channelId = chat.id;
  const basePts = 1000 + index * 20;
  const primarySkin = index % 2 === 0 ? 'default' : 'ancient';
  const primaryPacketImages = packetImageSet(primarySkin, index);
  const luckyPacketImages = packetImageSet('mythic', index);
  const title = `${chat.name} packet ${index + 1}`;
  const packetBase = {
    cid: channelId,
    from: chat.from,
    views: chat.views,
    reactions: chat.reactions,
  };

  return [
    {
      id: basePts,
      type: 1,
      cid: channelId,
      pts: basePts,
      from: chat.from,
      data: {
        text: chat.lastText,
        avatar: chat.icon,
      },
      views: chat.views,
      reactions: chat.reactions,
      ts: Date.now() - (index * 2 + 1) * 60_000,
    },
    {
      id: basePts + 1,
      type: 10,
      ...packetBase,
      pts: basePts + 1,
      data: {
        red_id: 5000 + channelId * 10 + 1,
        title,
        description: `${chat.name} exclusive red packet`,
        remark: 'Claimed by active viewers in the room',
        total_count: 18,
        claimed_count: 10 + (index % 4),
        status: 0,
        skin: primarySkin === 'default' ? 'default' : 'ancient_flame',
        rank: makePacketRank(channelId, index, chat.from, 188 + index * 10, 0),
        config: {
          images: primaryPacketImages,
          start_btns: [[{ text: 'Claim packet', url: '/mock/grab' }]],
          end_btns: [[{ text: 'View records', url: '/mock/history' }]],
        },
      },
      ts: Date.now() - (index * 2) * 60_000,
    },
    {
      id: basePts + 2,
      type: 1,
      cid: channelId,
      pts: basePts + 2,
      from: index % 2 === 0 ? 'Mock User' : 'Mina',
      data: { text: index % 2 === 0 ? 'Iâ€™m in for the next drop.' : 'Saved this packet for later.', avatar: chat.icon },
      views: chat.views + 5,
      reactions: [],
      ts: Date.now() - (index * 2 - 1) * 60_000,
    },
    {
      id: basePts + 3,
      type: 10,
      ...packetBase,
      pts: basePts + 3,
      data: {
        red_id: 6000 + channelId * 10 + 2,
        title: `${chat.name} lucky packet`,
        description: 'Second packet with a smaller claim pool.',
        remark: 'Room history is visible below',
        total_count: 20,
        claimed_count: 12,
        status: 0,
        skin: 'mythic_cosmos',
        rank: makePacketRank(channelId, index + 20, `${chat.from} Max`, 322 + index * 12, 8),
        config: {
          images: luckyPacketImages,
          start_btns: [[{ text: 'Open packet', url: '/mock/claim' }]],
          end_btns: [[{ text: 'See records', url: '/mock/done' }]],
        },
      },
      ts: Date.now() - (index * 2 - 2) * 60_000,
    },
  ];
});

function chatText(index: number) {
  const labels = mockText[mockLocale()];
  const safeIndex = Math.max(0, Math.min(index, mockChatCards.length - 1));
  return {
    name: String(mockChatCards[safeIndex]?.name ?? ''),
    description: String(mockChatCards[safeIndex]?.description ?? ''),
    lastText: String(mockChatCards[safeIndex]?.lastText ?? ''),
    labels,
  };
}

function chatIndexById(channelId: number): number {
  const index = mockChatCards.findIndex((item) => item.id === channelId);
  return index >= 0 ? index : 0;
}

function localizePacketData(data: AnyRecord | undefined, channelId: number): AnyRecord | undefined {
  if (!data) return data;
  const redId = Number(data.red_id ?? 0);
  if (redId >= 8000) return data;

  const index = chatIndexById(channelId);
  const { name, labels } = chatText(index);
  const isLucky = redId >= 6000;

  return {
    ...data,
    title: isLucky ? `${name} ${labels.lucky}` : `${name} ${labels.packet} ${index + 1}`,
    description: isLucky ? labels.luckyDesc : `${name} ${labels.packetDesc}`,
    remark: isLucky ? labels.historyRemark : labels.remark,
    config: {
      ...((data.config as AnyRecord | undefined) ?? {}),
      start_btns: [[{ text: isLucky ? labels.open : labels.claim, url: isLucky ? '/mock/claim' : '/mock/grab' }]],
      end_btns: [[{ text: isLucky ? labels.done : labels.history, url: isLucky ? '/mock/done' : '/mock/history' }]],
    },
  };
}

function localizeMessage<T extends AnyRecord>(message: T): T {
  const channelId = Number(message.cid ?? 1);
  const index = chatIndexById(channelId);
  const data = message.data as AnyRecord | undefined;

  if (message.type === 1) {
    return { ...message, data: { ...data, text: chatText(index).lastText } } as T;
  }

  if (message.type === 10) {
    return { ...message, data: localizePacketData(data, channelId) } as T;
  }

  return message;
}

function localizeChannel<T extends AnyRecord>(channel: T): T {
  const index = chatIndexById(Number(channel.id ?? 1));
  const text = chatText(index);
  return {
    ...channel,
    name: text.name,
    description: text.description,
    lastMsg: channel.lastMsg ? localizeMessage(channel.lastMsg as AnyRecord) : channel.lastMsg,
  } as T;
}

function localizeDialog<T extends AnyRecord>(dialog: T): T {
  const index = chatIndexById(Number(dialog.peerId ?? 1));
  const text = chatText(index);
  return {
    ...dialog,
    name: text.name,
    description: text.description,
    lastMsg: dialog.lastMsg ? localizeMessage(dialog.lastMsg as AnyRecord) : dialog.lastMsg,
  } as T;
}

function getMockChannelMessages(params?: AnyRecord) {
  const channelId = Number(params?.channelId ?? 1);
  const limit = Math.max(1, Number(params?.limit ?? 10) || 10);
  const beforePts = Number(params?.beforePts ?? 0) || 0;
  const afterPts = Number(params?.afterPts ?? 0) || 0;

  const filtered = mockChannelPackets
    .filter((item) => item.cid === channelId)
    .filter((item) => (beforePts > 0 ? item.pts < beforePts : true))
    .filter((item) => (afterPts > 0 ? item.pts > afterPts : true))
    .sort((left, right) => left.pts - right.pts);

  return filtered.slice(-limit).map((item) => localizeMessage(item as AnyRecord));
}

const mockBackpackItems = [
  { ns: 2015, activityNo: 1, name: 'Red Packet', icon: image('RP', '#dc2626'), description: 'Offline red packet item', count: 12 },
  { ns: 2015, activityNo: 2, name: 'Wheel Token', icon: image('WT', '#8b5cf6'), description: 'Offline wheel token', count: 8 },
];

const mockRedPacketSummary = { totalCount: 12, totalAmount: 18000, pendingCount: 4, usedCount: 8 };

const mockRedPacketLogs = Array.from({ length: 8 }, (_, index) => ({
  id: index + 1,
  rid: 9001,
  channelName: 'Mock Gift',
  amount: 1000 + index * 100,
  createdAt: makeDate(index),
}));

const mockRank = [
  { rank: 1, uid: 10001, nickname: 'Mock User', amount: 3200, grabbedAt: '12:00:00' },
  { rank: 2, uid: 60001, nickname: 'Friend 1', amount: 2400, grabbedAt: '12:01:00' },
];

const mockWsToken = {
  token: 'mock-ws-token',
  url: 'ws://127.0.0.1/mock-ws',
};

export async function mockApiGet(path: string, params?: AnyRecord): Promise<unknown> {
  switch (path) {
    case API.API_USER_ME:
      return ok({ user: mockUser });
    case API.API_AUTH_DEVICE_LOGIN:
    case API.API_AUTH_EMAIL_REGISTER:
    case API.API_AUTH_EMAIL_LOGIN:
    case API.API_AUTH_PLATFORM_LOGIN:
      return ok({ token: 'mock-token', user: mockUser, entryIdrBonus: { amount: 1000 } });
    case API.API_AUTH_BIND_EMAIL:
    case API.API_AUTH_UNBIND_EMAIL:
    case API.API_USER_SET_USERNAME:
    case API.API_USER_UPDATE_EMAIL:
    case API.API_USER_SET_PASSWORD:
      return ok(mockUser);
    case API.API_GAME_PLATFORMS:
      return ok({ list: mockPlatforms });
    case API.API_GAME_BINDINGS:
      return ok(mockBindings);
    case API.API_GAME_BIND_PHONE:
      return ok({
        ns: Number(params?.ns ?? 2015),
        platformName: HOT_GAMES[0]?.name ?? 'Mock Game',
        platformIcon: HOT_GAMES[0]?.icon ?? image('MC', '#f43f5e'),
        phone: String(params?.phone ?? '081234567890'),
        gameId: 'G-10001',
        nickname: mockUser.nickname,
        vipLevel: 3,
        bound: true,
        bindRewardHint: 'Mock bind reward',
      });
    case API.API_GAME_UNBIND:
      return ok({ ok: true });
    case API.API_GAME_PLATFORM_DETAIL:
      return ok({
        platform: mockPlatforms[0],
        binding: mockBindings.list[0],
        activities: mockActivities,
        games: HOT_GAMES,
        channels: mockChannelList.map((item) => {
          const ch = localizeChannel(item as AnyRecord);
          return { id: ch.id, ns: ch.ns, name: ch.name, icon: ch.icon, type: ch.type };
        }),
        channelConfig: JSON.stringify({ show_guide: true }),
      });
    case API.API_GAME_USER_INFO:
      return ok({
        gameUid: 9001001,
        username: 'mockuser',
        nickname: mockUser.nickname,
        phone: '081234567890',
        balance: 320000,
        vipLevel: 3,
        totalBet: 1200000,
        totalWin: 980000,
        registerAt: makeDate(120),
        status: 1,
      });
    case API.API_GAME_ACTIVITY_DETAIL:
      return ok({ ...mockActivities[0], config: JSON.stringify({ award: [{ id: 1, award_type: 'gold', need_money: 1, award_value: 1000, today_limit_count: 10 }], reward_mode: 'mock' }) });
    case API.API_GAME_CLAIM_REWARD:
      return ok({ redPacketCount: 1, totalRedPacketCount: 8, orders: [{ id: 1, title: 'Mock reward', icon: image('RW', '#ef4444'), desc: 'Mock order', amount: 1000, status: 1, createdAt: makeDate(0) }] });
    case API.API_GAME_ACTIVITY_ORDERS:
      return ok(paginate([{ id: 1, title: 'Mock activity order', icon: image('AO', '#22c55e'), desc: 'Offline', amount: 1000, status: 1, createdAt: makeDate(0) }], params));
    case API.API_WALLET_INFO:
      return ok(mockWalletInfo);
    case API.API_BACKPACK_ITEMS:
      return ok({ list: mockBackpackItems });
    case API.API_BACKPACK_RED_SUMMARY:
      return ok(mockRedPacketSummary);
    case API.API_BACKPACK_RED_LOGS:
      return ok(paginate(mockRedPacketLogs.map((item) => ({ ...item, channelName: `${chatText(0).name} ${chatText(0).labels.packet}` })), params));
    case API.API_RED_GRAB:
      mockWalletInfo = {
        ...mockWalletInfo,
        idr: mockWalletInfo.idr + 300,
        balance: mockWalletInfo.balance + 3,
        totalWithdraw: mockWalletInfo.totalWithdraw + 300,
      };
      return ok({ rid: Number(params?.rid ?? 9001), amounts: [100, 200], total: 300, remain: 2, rank: mockRank });
    case API.API_CHANNEL_LIST:
    case API.API_CHANNEL_SUBSCRIPTIONS:
      return ok({ list: mockChannelList.map((item) => localizeChannel(item as AnyRecord)) });
    case API.API_CHANNEL_MESSAGES:
      return ok({ list: getMockChannelMessages(params) });
    case API.API_CHANNEL_REACTION:
      return ok({ reactions: [{ emoji: '👍', count: 1 }] });
    case API.API_DIALOG_LIST:
      return ok({ list: mockDialogList.map((item) => localizeDialog(item as AnyRecord)) });
    case API.API_WS_TOKEN:
      return ok(mockWsToken);
    default:
      return ok({});
  }
}

export async function mockApiPost(path: string, body?: AnyRecord): Promise<unknown> {
  return mockApiGet(path, body);
}

export async function mockApiPostFormData(path: string): Promise<unknown> {
  return mockApiGet(path);
}
