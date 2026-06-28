/**
 * 抢包前绑定引导：教学媒体 URL（兜底常量，仅在 channel.config 缺失时使用）
 * 实际媒体由 `useTutorialMediaConfig` 从 `channel.config`（JSON）解析：
 *   { "pic": "...", "link": "...", "video": "..." }
 * 后端管理端在频道上配置即可下发新地址，无需改前端。
 */
export const REDPACKET_BIND_TUTORIAL_VIDEO_URL =
  "https://2603-file.ydgsgs.com/file/222.mp4";

export const REDPACKET_BIND_TUTORIAL_IMAGE_URL =
  "https://img.ydgsgs.com/biz/RZJwZ_1234.jpg";

/**
 * 默认教学使用的游戏平台 ns：测试页与无频道上下文时用于挑选 `channel.config`。
 * 真实抢包失败时优先用消息所属频道的 `ns`，找不到才回退到此默认值。
 */
export const REDPACKET_BIND_TUTORIAL_DEFAULT_NS = 1;

/**
 * 弹窗外壳底色：mixHex(步骤点主色 colors.primary, border, 本值)
 * 与步骤指示同色源，数值越大越偏灰（0=纯主色，1=纯 border）
 */
export const REDPACKET_BIND_TUTORIAL_SHELL_DOT_PRIMARY_MIX_TOWARD_BORDER = 0.5;

/**
 * 教学内容区（Scroll 外圈）底色：同源 primary→border，比例高于外壳，视觉上更灰一层
 */
export const REDPACKET_BIND_TUTORIAL_CONTENT_DOT_PRIMARY_MIX_TOWARD_BORDER = 0.78;

/** 媒体框内极淡叠色：主色 + 透明度，略灰于内容区外圈 */
export const REDPACKET_BIND_TUTORIAL_MEDIA_DOT_PRIMARY_ALPHA = 0.1;

/** 步骤非当前点、顶栏渐变淡化端与主色混合时使用的不透明度（0~1），须与 StepDots 一致 */
export const REDPACKET_BIND_TUTORIAL_PRIMARY_SOFT_ALPHA = 0.52;
