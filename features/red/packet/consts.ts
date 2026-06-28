import { Dimensions } from 'react-native';

// ─── 抢礼包接口错误码（与后端约定） ───

/** 账号未绑定平台 */
export const RED_PACKET_API_ERR_ACCOUNT_NOT_BOUND = 6321;

/** 今日额度等用尽 */
export const RED_PACKET_API_ERR_NO_QUOTA = 6115;

// ─── 礼包卡片布局 ───

/** 多图轮播时单张预览宽度 */
export const RED_PACKET_CARD_CAROUSEL_ITEM_WIDTH = Dimensions.get('window').width * 0.8 - 10;

/** 卡片内排行榜预览展示条数 */
export const RED_PACKET_CARD_RANK_PREVIEW_COUNT = 16;

/** 昵称展示上限与截断保留字符数 */
export const RED_PACKET_CARD_NICKNAME_MAX_LEN = 12;
export const RED_PACKET_CARD_NICKNAME_TRUNCATE_KEEP = 9;
