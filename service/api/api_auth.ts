import {
  API_AUTH_BIND_EMAIL,
  API_AUTH_DEVICE_LOGIN,
  API_AUTH_EMAIL_LOGIN,
  API_AUTH_EMAIL_REGISTER,
  API_AUTH_PLATFORM_LOGIN,
  API_AUTH_UNBIND_EMAIL,
  API_USER_ME,
  API_USER_SET_PASSWORD,
  API_USER_SET_USERNAME,
  API_USER_UPDATE_EMAIL,
} from '@/shared/consts/api_paths';
import { APP_CONFIG } from '@/shared/consts/config';
import { getDeviceId } from '@/service/device_id';
import type { AuthUser, DeviceLoginResult } from '@/shared/types/auth';
import { apiGet, apiPost } from './index';

export type { AuthUser, DeviceLoginResult, UpdateProfilePayload } from '@/shared/types/auth';
import type { UpdateProfilePayload } from '@/shared/types/auth';
export type CurrentUserResult = { user: AuthUser; entryIdrBonus?: { amount: number } };

function resolveUrl(path: string): string {
  if (!path || path.startsWith('http')) return path;
  return path;
}

/** 解析返回用户头像为完整 URL */
function resolveUserAvatar<T extends { avatar?: string }>(user: T): T {
  if (user?.avatar) {
    user.avatar = resolveUrl(user.avatar);
  }
  return user;
}

export async function deviceLogin(deviceId: string): Promise<DeviceLoginResult> {
  const result = await apiPost<DeviceLoginResult>(API_AUTH_DEVICE_LOGIN, {
    deviceId,
    ns: APP_CONFIG.namespace,
  });
  if (result.user) resolveUserAvatar(result.user);
  return result;
}

/**
 * 邮箱注册
 * POST /auth/email-register
 */
export async function emailRegister(email: string, password: string): Promise<DeviceLoginResult> {
  const deviceId = await getDeviceId();
  const result = await apiPost<DeviceLoginResult>(API_AUTH_EMAIL_REGISTER, {
    email,
    password,
    deviceId,
    ns: APP_CONFIG.namespace,
  });
  if (result.user) resolveUserAvatar(result.user);
  return result;
}

/**
 * 邮箱/用户名登录（后端根据 account 格式判断是邮箱还是用户名）
 * POST /auth/email-login
 */
export async function emailLogin(account: string, password: string): Promise<DeviceLoginResult> {
  const deviceId = await getDeviceId();
  const result = await apiPost<DeviceLoginResult>(API_AUTH_EMAIL_LOGIN, {
    account,
    password,
    deviceId,
    ns: APP_CONFIG.namespace,
  });
  if (result.user) resolveUserAvatar(result.user);
  return result;
}

/**
 * 游戏平台手机号登录
 * POST /auth/platform-login
 *
 * `ns` 即游戏平台 ns（唯一标识）。
 */
export async function platformLogin(ns: number, phone: string): Promise<DeviceLoginResult> {
  const deviceId = await getDeviceId();
  const result = await apiPost<DeviceLoginResult>(API_AUTH_PLATFORM_LOGIN, {
    ns,
    phone,
    deviceId,
  });
  if (result.user) resolveUserAvatar(result.user);
  return result;
}

/**
 * 绑定邮箱到当前账号（需已登录）
 * POST /auth/bind-email
 */
export async function bindEmail(email: string, password: string): Promise<AuthUser> {
  const result = await apiPost<AuthUser>(API_AUTH_BIND_EMAIL, { email, password });
  if (result) resolveUserAvatar(result);
  return result;
}

/**
 * 解绑邮箱（需已登录，验证密码）
 * POST /auth/unbind-email
 */
export async function unbindEmail(password: string): Promise<AuthUser> {
  const result = await apiPost<AuthUser>(API_AUTH_UNBIND_EMAIL, { password });
  if (result) resolveUserAvatar(result);
  return result;
}

/**
 * 设置用户名
 * POST /user/set-username
 */
export async function setUsername(username: string): Promise<AuthUser> {
  const result = await apiPost<{ user: AuthUser }>(API_USER_SET_USERNAME, { username });
  const u = result.user ?? result;
  if (u) resolveUserAvatar(u);
  return u;
}

/**
 * 修改邮箱（已登录用户）
 * POST /user/update-email
 */
export async function updateEmail(email: string): Promise<AuthUser> {
  const result = await apiPost<{ user: AuthUser }>(API_USER_UPDATE_EMAIL, { email });
  const u = result.user ?? result;
  if (u) resolveUserAvatar(u);
  return u;
}

/**
 * 更新当前用户资料
 * POST /user/update-profile
 */
export async function updateProfile(payload: UpdateProfilePayload): Promise<AuthUser> {
  const deviceId = await getDeviceId();
  const result = await apiPost<AuthUser>('/user/update-profile', {
    deviceId,
    ns: APP_CONFIG.namespace,
    nickname: payload.nickname.trim(),
    bio: payload.bio?.trim() ?? '',
  });
  if (result) resolveUserAvatar(result);
  return result;
}

/**
 * 设置密码（已有用户名但未设置密码的用户）
 * POST /user/set-password
 */
export async function setPassword(password: string): Promise<AuthUser> {
  const result = await apiPost<{ user: AuthUser }>(API_USER_SET_PASSWORD, { password });
  const u = result.user ?? result;
  if (u) resolveUserAvatar(u);
  return u;
}

/**
 * 获取当前登录用户信息（通过已有 token 鉴权）
 * GET /user/me
 */
export async function fetchCurrentUser(): Promise<CurrentUserResult> {
  const result = await apiGet<CurrentUserResult>(API_USER_ME);
  const u = result.user;
  if (u) resolveUserAvatar(u);
  return result;
}

