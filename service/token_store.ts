/**
 * 内存级 token 存储，确保 Web/Native 都能正常传递 token。
 * AuthContext 登录后调用 setToken，api.ts 每次请求时调用 getToken。
 *
 * 模块加载时从 SQLite 同步读取 token，避免首帧 SWR 请求因 useEffect 未执行而拿到 null。
 */
import { STORAGE_KEY_AUTH_TOKEN } from '@/shared/consts/storage_keys';
import { getSetting } from '@/service/db/settings_repo';

let _token: string | null = getSetting(STORAGE_KEY_AUTH_TOKEN);

export function setToken(token: string | null) {
  _token = token;
}

export function getToken(): string | null {
  if (!_token) {
    _token = getSetting(STORAGE_KEY_AUTH_TOKEN);
  }
  return _token;
}
