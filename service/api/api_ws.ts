import { API_WS_TOKEN } from '@/shared/consts/api_paths';

import { apiPost } from './';
import { getDeviceId } from '../device_id';
import type { WsTokenResponse } from '@/shared/types/ws_message';

export type { WsTokenResponse } from '@/shared/types/ws_message';

/**
 * POST /ws/token 获取 Centrifugo WebSocket 连接 Token 和地址。
 * 客户端拿到后自行连接并订阅频道。
 */
export async function fetchWsToken(): Promise<WsTokenResponse> {
  const deviceId = await getDeviceId();
  return apiPost<WsTokenResponse>(API_WS_TOKEN, { deviceId });
}
