// 频道相关的全局业务常量
//
// 频道 type 与后端 consts.ChannelType 对齐：
//   1 = 红包频道（默认主频道）
//   2 = 闲聊频道
// 客户端目前只订阅红包频道，因此把「默认订阅类型集合」直接固化为 [CHANNEL_TYPE_RED]。
// 后续如果要再放开其它类型，再扩展此处常量即可。

/** 红包频道类型（channel.type=1） */
export const CHANNEL_TYPE_RED = 1;

/** 闲聊频道类型（channel.type=2） */
export const CHANNEL_TYPE_CHAT = 2;

/** 客户端默认订阅的频道 type 集合（用于「主页频道列表 / 可订阅频道」接口的 types 入参） */
export const DEFAULT_CHANNEL_TYPES: readonly number[] = [CHANNEL_TYPE_RED];
