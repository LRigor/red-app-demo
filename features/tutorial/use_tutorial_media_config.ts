import { useMemo } from "react";
import useSWR from "swr"; // 数据请求与缓存

import { SWR_TUTORIAL_MEDIA_CONFIG } from "@/shared/consts/swr_keys";
import {
  REDPACKET_BIND_TUTORIAL_DEFAULT_NS,
  REDPACKET_BIND_TUTORIAL_IMAGE_URL,
  REDPACKET_BIND_TUTORIAL_VIDEO_URL,
} from "@/features/tutorial/consts";
import { useUser } from "@/shared/hooks/use_user";
import { fetchChannelList } from "@/service/api/api_channel";
import { fetchPlatformDetail } from "@/service/api/api_game";
import { useVisitUrl } from "@/features/game/use_visit_url";

import type { Channel } from "@/shared/types/channel";
import type { GamePlatformDetail } from "@/shared/types/game";

/**
 * `channel.config` 的完整 JSON 结构（管理端维护）。
 * 当前仅消费 `guide` 子节点，其它业务字段由各自 hook 自行扩展。
 *
 * 后台示例：
 * ```json
 * {
 *   "guide": {
 *     "pic":   "https://img.ydgsgs.com/biz/RZJwZ_1234.jpg",
 *     "link":  "https://h5.x78h.com/",
 *     "video": "https://img.red2406.com/biz/ketua.mp4"
 *   },
 * }
 * ```
 */
interface RawChannelConfig {
  /** 是否弹出绑定引导视频弹窗（后台可控开关，缺省默认 true 开启） */
  show_guide?: boolean;
  /** 抢包前绑定教程的媒体配置（视频 / 图片 / 「访问平台」降级外链） */
  guide?: {
    /** 教学第二页图片 URL */
    pic?: string;
    /** 教学第一页「访问平台」外链 URL */
    link?: string;
    /** 教学第一页视频 URL */
    video?: string;
  };
}

/** 命中的频道精简信息（用于测试页 / debug 显示，不暴露完整 Channel 字段） */
export interface MatchedChannelBrief {
  id: number;
  name: string;
  sort: number;
  /** 原始 config 字符串（未 parse），便于排查后台填值是否正确 */
  rawConfig: string | null;
}

/** 教学媒体解析结果（已附带兜底值，组件可直接渲染） */
export interface TutorialMediaConfig {
  /** 教学第一页视频 URL（缺失时回退到 consts/tutorial 常量） */
  video: string;
  /** 教学第二页图片 URL（缺失时回退到 consts/tutorial 常量） */
  pic: string;
  /** 第一页「访问平台」外链；无配置则为 null（由调用方决定降级路由） */
  link: string | null;
  /** visit_urls + 规则解析；不成则 guide.link → platform.url */
  visitLink: string | null;
  /** true=至少一字段来自 channel.config；false=完全走兜底常量 */
  fromApi: boolean;
  /** 首轮请求是否进行中（用于「访问平台」按钮 loading 态） */
  isLoading: boolean;
  /** 实际选中的那一条频道（默认 matched[0]，可由 channelIdOverride 切换），仅 debug 用 */
  matchedChannel: MatchedChannelBrief | null;
  /** 命中的所有同 ns 频道（按 API 返回顺序），仅 debug 用 */
  matchedChannels: MatchedChannelBrief[];
  /** 当前是否在用 channelIdOverride 指定的那条；false=走默认「第一条」 */
  isOverridden: boolean;
}

/** 解析 channel.config（JSON 字符串）；非法时返回 null，组件会走兜底 */
function tryParseConfig(
  raw: string | null | undefined,
): RawChannelConfig | null {
  if (!raw) return null;
  const t = raw.trim();
  if (!t) return null;
  try {
    const parsed = JSON.parse(t);
    return parsed && typeof parsed === "object"
      ? (parsed as RawChannelConfig)
      : null;
  } catch {
    return null;
  }
}

/** 在频道列表中过滤出同 ns 的频道（保留 API 返回顺序，用于测试页展示） */
function findChannelsByNs(list: Channel[], ns: number): Channel[] {
  return list.filter((c) => c.ns === ns);
}

function toBrief(c: Channel): MatchedChannelBrief {
  return { id: c.id, name: c.name, sort: c.sort, rawConfig: c.config ?? null };
}

/**
 * 取频道 config 中的教学媒体（视频 / 图片 / 外链）。
 *
 * - 优先使用传入 ns；无传入时使用默认 `REDPACKET_BIND_TUTORIAL_DEFAULT_NS`
 * - 数据源：`fetchChannelList(null)` → 过滤同 `ns` 的全部频道 → **取列表第一条**作为教程默认源 → 解析其 `config` JSON
 * - 命中多条时若传入 `channelIdOverride`，则强制选用该 id 的频道；找不到则回退第一条
 * - 字段缺失或解析失败时回退至 `consts/tutorial` 内的兜底常量，UI 不会空白
 * - SWR 缓存以 `[SWR_TUTORIAL_MEDIA_CONFIG, ns]` 为 key，跨弹窗共享
 *
 * @param ns 频道所属游戏平台 ns；可选，缺省走默认平台
 * @param enabled 是否触发请求（弹窗未显示时传 false 可避免无意义拉取）
 * @param channelIdOverride 命中多条时强制使用的 channel.id；不传 / 0 / 找不到 → 用 matched[0]
 */
export function useTutorialMediaConfig(
  ns?: number,
  enabled = true,
  channelIdOverride?: number,
): TutorialMediaConfig {
  const { user } = useUser();
  const targetNs =
    ns && ns > 0 ? ns : REDPACKET_BIND_TUTORIAL_DEFAULT_NS;

  const swr = useSWR(
    enabled ? ([SWR_TUTORIAL_MEDIA_CONFIG, targetNs, user?.adSource] as const) : null,
    async ([, nsArg]: readonly [string, number, string | undefined]) => {
      const res = await fetchChannelList(null); // 不区分 type，全部频道里找
      const matches = findChannelsByNs(res.list ?? [], nsArg);
      let platformDetail: GamePlatformDetail | null = null;
      try {
        platformDetail = await fetchPlatformDetail({ ns: nsArg });
      } catch {
        /* 接口失败时仍可仅用频道 guide */
      }
      return { matched: matches.map(toBrief), platformDetail };
    },
    { revalidateOnFocus: false },
  );

  const matchedChannels = swr.data?.matched ?? [];

  // 选中条：优先用 channelIdOverride 指定的；找不到回退第一条
  const { matchedChannel, isOverridden } = useMemo(() => {
    if (channelIdOverride && channelIdOverride > 0) {
      const hit = matchedChannels.find((c) => c.id === channelIdOverride);
      if (hit) return { matchedChannel: hit, isOverridden: true };
    }
    return { matchedChannel: matchedChannels[0] ?? null, isOverridden: false };
  }, [matchedChannels, channelIdOverride]);

  // 仅取 config.guide 节点；缺 guide / 字段缺失 / 非法 JSON 都会走兜底常量
  const guide = tryParseConfig(matchedChannel?.rawConfig ?? null)?.guide;
  const video = (
    guide?.video?.trim() || REDPACKET_BIND_TUTORIAL_VIDEO_URL
  ).trim();
  const pic = (guide?.pic?.trim() || REDPACKET_BIND_TUTORIAL_IMAGE_URL).trim();
  const link = guide?.link?.trim() || null;

  const platformDetail = swr.data?.platformDetail ?? null;

  const visitLink = useVisitUrl({
    platformUrl: platformDetail?.platform?.url ?? null,
    guideLink: link,
  });

  const fromApi = !!guide && !!(guide.video || guide.pic || guide.link);

  return {
    video,
    pic,
    link,
    visitLink,
    fromApi,
    isLoading: swr.isLoading,
    matchedChannel,
    matchedChannels,
    isOverridden,
  };
}
