// ── 节点模块样式常量 ──
// 色彩已迁移至 CSS 变量（global.css --node-*），可通过 node_themes.ts 切换风格
import { shadow, textShadow } from '@/shared/utility/xstyle/shadow';

/** 横幅高度（保留供详情页使用） */
export const BANNER_H = 170;

/** 节点详情页面包屑/链接颜色（V2EX 风格青蓝色） */
export const NODE_LINK_COLOR = '#03C8FF';

/** 节点详情头部卡片背景色（深青色） */
export const NODE_HEADER_BG = '#001d25';

/** V2EX 官网风格 Tab：激活态文字与下划线用的浅色（贴近白而不刺眼） */
export const NODE_V2_TAB_ACTIVE_FG = 'rgba(255,255,255,0.92)';
/** V2EX 官网风格 Tab：未选中文字 */
export const NODE_V2_TAB_INACTIVE_FG = 'rgba(255,255,255,0.42)';

// ── 横幅静态样式 ──

export const bannerShadowStyle = { elevation: 4, ...shadow({ color: '#000', offsetX: 0, offsetY: 3, opacity: 0.2, radius: 8 }) };

export const bannerTextStyle = { color: '#fff', fontSize: 12, fontWeight: '500' as const, letterSpacing: 2, ...textShadow({ color: 'rgba(0,0,0,0.5)', offsetX: 0, offsetY: 1, radius: 3 }) };

// ── 天气覆盖层容器样式 ──

export const weatherContainerStyle = { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' as const };
