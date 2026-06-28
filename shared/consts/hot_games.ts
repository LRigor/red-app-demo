import { CHANNEL_ASSETS } from '@/shared/consts/channel_assets';

export type HotGameLocale = 'zh-CN' | 'zh-TW' | 'en' | 'id' | 'th' | 'ja';

export interface HotGame {
  name: string;
  desc: string;
  link: string;
  image: string;
  icon: string;
}

function getGameDesc(locale: HotGameLocale, name: string): string {
  switch (locale) {
    case 'zh-TW':
      return `${name} 示範遊戲平台`;
    case 'en':
      return `${name} demo game platform`;
    case 'id':
      return `${name} platform game demo`;
    case 'th':
      return `${name} แพลตฟอร์มเกมตัวอย่าง`;
    case 'ja':
      return `${name} のデモゲームプラットフォーム`;
    case 'zh-CN':
    default:
      return `${name} 演示游戏平台`;
  }
}

function gameLink(name: string, desc: string): string {
  const html = `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><style>
    html,body{margin:0;width:100%;height:100%;background:linear-gradient(180deg,#120f23,#08070f);color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
    .wrap{box-sizing:border-box;width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:24px}
    .card{width:min(92vw,420px);border-radius:24px;padding:24px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(18px);text-align:center}
    .tag{display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(139,92,246,.18);color:#c4b5fd;font-size:12px;font-weight:700;letter-spacing:.08em}
    h1{margin:16px 0 8px;font-size:28px;line-height:1.15}
    p{margin:0;color:rgba(255,255,255,.72);line-height:1.6;font-size:15px}
    .btn{margin-top:20px;display:inline-block;padding:12px 18px;border-radius:14px;background:linear-gradient(135deg,#8b5cf6,#ec4899);color:#fff;font-weight:700;text-decoration:none}
    .meta{margin-top:18px;font-size:12px;color:rgba(255,255,255,.45)}
  </style></head><body><div class="wrap"><div class="card"><div class="tag">ONLINE</div><h1>${name}</h1><p>${desc}</p><a class="btn" href="javascript:void(0)">Play Now</a><div class="meta">Mock frontend preview only</div></div></div></body></html>`;
  return `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
}

export function makeHotGame(name: string, image: string, locale: HotGameLocale = 'en'): HotGame {
  const desc = getGameDesc(locale, name);
  return {
    name,
    desc,
    link: gameLink(name, desc),
    image,
    icon: image,
  };
}

export const HOT_GAMES: HotGame[] = CHANNEL_ASSETS.map((asset) => makeHotGame(asset.name, asset.uri));
