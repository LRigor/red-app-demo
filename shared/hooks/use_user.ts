/**
 * useUser â€” SWR é©±åŠ¨çš„ç”¨æˆ·ä¼šè¯ç®¡ç†
 *
 * æ ¸å¿ƒæ€è·¯ï¼š
 *  - useSWR('current-user') ä½œä¸ºå…¨å±€å•ä¸€æ•°æ®æºï¼Œæ‰€æœ‰ç»„ä»¶å…±äº«åŒä¸€ä»½ç¼“å­˜
 *  - ç™»å½•/ç™»å‡º/æ›´æ–° é€šè¿‡ mutate() åŒæ­¥æ›´æ–° SWR ç¼“å­˜ + æŒä¹…å­˜å‚¨
 *  - è¯»å–èµ° SWR ç¼“å­˜ï¼ˆå†…å­˜çº§é€Ÿåº¦ï¼‰ï¼Œä¸ä¾èµ– Context re-render
 */
import { useCallback, useEffect } from 'react';
import useSWR from 'swr';

import { APP_CONFIG } from '@/shared/consts/config';
import { STORAGE_KEY_AUTH_TOKEN, STORAGE_KEY_AUTH_USER, STORAGE_KEY_LAST_NICKNAME, STORAGE_KEY_LOGGED_OUT } from '@/shared/consts/storage_keys';
import { AnalyticsEvents, logEvent, setUserProperties } from '@/service/analytics';
import { setPendingEntryIdrPopup } from '@/features/launch/entry_idr_popup_pending';
import {
  type AuthUser,
  type DeviceLoginResult,
  bindEmail as bindEmailApi,
  unbindEmail as unbindEmailApi,
  deviceLogin,
  emailLogin as emailLoginApi,
  emailRegister as emailRegisterApi,
  fetchCurrentUser,
  platformLogin as platformLoginApi,
  setPassword as setPasswordApi,
  setUsername as setUsernameApi,
  updateEmail as updateEmailApi,
  updateProfile as updateProfileApi,
} from '@/service/api/api_auth';
import { getDeviceId } from '@/service/device_id';
import { getSetting, setSetting, removeSetting } from '@/service/db/settings_repo';
import { setToken as setMemoryToken } from '@/service/token_store';

import type { UserSession } from '@/shared/types/auth';
export type { UserSession } from '@/shared/types/auth';

// â”€â”€â”€ SWR Key & Fetcher â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const SWR_KEY = 'current-user';

/**
 * åŒæ­¥ä»ŽæŒä¹…å­˜å‚¨è¯»å–ä¼šè¯ã€‚
 * ä½œä¸º SWR çš„ fetcher å’Œ fallbackData ä½¿ç”¨ã€‚
 */
function loadSession(): UserSession {
  const loggedOut = getSetting(STORAGE_KEY_LOGGED_OUT);
  if (loggedOut === '1' || loggedOut === 'true') {
    return { user: null, token: null, loggedOut: true };
  }
  const savedToken = getSetting(STORAGE_KEY_AUTH_TOKEN);
  const savedUser = getSetting(STORAGE_KEY_AUTH_USER);
  if (savedToken && savedUser) {
    try {
      return { user: JSON.parse(savedUser), token: savedToken, loggedOut: false };
    } catch { /* corrupted, treat as empty */ }
  }
  return { user: null, token: null, loggedOut: false };
}

// æ¨¡å—çº§æ ‡å¿—ï¼Œç¡®ä¿ bootstrap å…¨å±€åªæ‰§è¡Œä¸€æ¬¡
// useRef æ˜¯ç»„ä»¶å®žä¾‹çº§åˆ«çš„ï¼ŒuseUser() è¢«å¤šå¤„è°ƒç”¨æ—¶æ¯ä¸ªå®žä¾‹éƒ½æœ‰ç‹¬ç«‹ refï¼Œ
// ä¼šå¯¼è‡´å¹¶å‘å¤šæ¬¡ deviceLogin åˆ›å»ºå¤šä¸ªè´¦æˆ·
let _bootstrapped = false;
let _bootstrapping = false; // é˜²æ­¢å¹¶å‘ï¼šå¼‚æ­¥è¿›è¡Œä¸­æ—¶é˜»æ­¢é‡å¤è§¦å‘
let _bootstrapAttempts = 0;
const MAX_BOOTSTRAP_ATTEMPTS = 3;
const INITIAL_SESSION = loadSession();
const INITIAL_SESSION_HAS_AUTH = !!INITIAL_SESSION.user && !!INITIAL_SESSION.token && !INITIAL_SESSION.loggedOut;
let _startupRefreshDone = false;
let _startupRefreshInFlight = false;

// â”€â”€â”€ Hook â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function useUser() {
  const { data, mutate, isLoading } = useSWR<UserSession>(
    SWR_KEY,
    loadSession,
    {
      fallbackData: INITIAL_SESSION,
      revalidateOnMount: true,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      revalidateIfStale: false,
    },
  );

  const session = data ?? { user: null, token: null, loggedOut: false };
  const { user, token } = session;
  const isLoggedOut = session.loggedOut;
  const isGuest = !user || user.regType === 'device' || !user.regType;

  // å†…å­˜ token ä¸Ž SWR ç¼“å­˜åŒæ­¥ï¼ˆä»…åœ¨æœ‰å€¼æ—¶å†™å…¥ï¼Œé¿å…çƒ­æ›´æ–°æ—¶çŸ­æš‚æ¸…ç©ºå¯¼è‡´è¯·æ±‚æ—  tokenï¼‰
  useEffect(() => {
    if (token) setMemoryToken(token);
  }, [token]);

  // é¦–æ¬¡å¯åŠ¨ bootstrapï¼šæ— ç¼“å­˜ä¸”æœªé€€å‡º â†’ è‡ªåŠ¨æ¸¸å®¢ç™»å½•ï¼ˆä»…æ‰§è¡Œä¸€æ¬¡ï¼‰
  useEffect(() => {
    if (_bootstrapped || _bootstrapping || isLoading) return;
    if (user || isLoggedOut) {
      _bootstrapped = true;
      // è€ç”¨æˆ·é‡è£…åœºæ™¯ï¼šsession å·²ç¼“å­˜ä¸ä¼šèµ° saveSessionï¼Œä½† captureFromClipboard
      // å¯èƒ½åˆšå†™å…¥äº† fbclidï¼Œéœ€è¦åœ¨è¿™é‡Œä¸»åŠ¨ flush
      return;
    }
    // è¶…è¿‡é‡è¯•ä¸Šé™ï¼šåœæ­¢å°è¯•ï¼Œé¿å…æ— é™å¾ªçŽ¯
    if (_bootstrapAttempts >= MAX_BOOTSTRAP_ATTEMPTS) return;

    _bootstrapping = true;
    _bootstrapAttempts += 1;

    (async () => {
      try {
        const did = await getDeviceId();
        const result = await deviceLogin(did);
        await saveSession(result);
        _bootstrapped = true;
      } catch (err) {
        console.warn(`[bootstrap] è‡ªåŠ¨ç™»å½•å¤±è´¥ (${_bootstrapAttempts}/${MAX_BOOTSTRAP_ATTEMPTS}):`, err);
        _bootstrapping = false;
        // è§¦å‘ SWR é‡æ–°è¯»å– â†’ isLoading çŸ­æš‚å˜åŒ– â†’ effect é‡è·‘ â†’ ä¸‹æ¬¡é‡è¯•
        mutate(undefined, { revalidate: true });
      }
    })();
  }, [isLoading, user, isLoggedOut, mutate]);

  // ä¸Šæ¬¡å·²ç™»å½•çš„å¸¸è§„åˆ·æ–°åœºæ™¯ï¼šæä¾› app é‡æ–°åŠ è½½ / F5 åŽçš„å¥–åŠ±å¼¹çª—è§¦å‘
  useEffect(() => {
    if (_startupRefreshDone || _startupRefreshInFlight) return;
    if (!INITIAL_SESSION_HAS_AUTH) {
      _startupRefreshDone = true;
      return;
    }
    if (isLoading || !user || !token || isLoggedOut) return;

    _startupRefreshInFlight = true;
    refreshUser()
      .catch((err) => {
        console.warn('[useUser] startup refresh failed:', err);
      })
      .finally(() => {
        _startupRefreshInFlight = false;
        _startupRefreshDone = true;
      });
  }, [isLoading, user, token, isLoggedOut, refreshUser]);

  // â”€â”€ æ ¸å¿ƒå†™æ“ä½œ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  /** ä¿å­˜ç™»å½•ç»“æžœ â†’ æŒä¹…å­˜å‚¨ + SWR ç¼“å­˜ + åŸ‹ç‚¹ + FB å½’å› ä¸ŠæŠ¥ */
  const saveSession = useCallback(async (result: DeviceLoginResult) => {
    setMemoryToken(result.token);
    // token ä¿ç•™ AsyncStorage å†™å…¥ï¼Œç¡®ä¿ token_store æ¨¡å—çº§åŒæ­¥è¯»å–å¯ç”¨
    setSetting(STORAGE_KEY_AUTH_TOKEN, result.token);
    setSetting(STORAGE_KEY_AUTH_TOKEN, result.token);
    setSetting(STORAGE_KEY_AUTH_USER, JSON.stringify(result.user));
    if (result.user.nickname) setSetting(STORAGE_KEY_LAST_NICKNAME, result.user.nickname);
    removeSetting(STORAGE_KEY_LOGGED_OUT);
    await mutate(
      { user: result.user, token: result.token, loggedOut: false },
      { revalidate: false },
    );
    logEvent(AnalyticsEvents.LOGIN, { uid: result.user.id });
    setUserProperties(result.user.id, APP_CONFIG.namespace);
  }, [mutate]);

  /** å±€éƒ¨æ›´æ–°ç”¨æˆ·å­—æ®µï¼ˆåˆå¹¶ï¼‰â†’ æŒä¹…å­˜å‚¨ + SWR ç¼“å­˜ */
  const patchUser = useCallback(async (partial: Partial<AuthUser>) => {
    if (!user || !token) return;
    const merged: AuthUser = { ...user, ...partial };
    setSetting(STORAGE_KEY_AUTH_USER, JSON.stringify(merged));
    await mutate(
      { user: merged, token, loggedOut: false },
      { revalidate: false },
    );
  }, [mutate, user, token]);

  /** é€€å‡ºç™»å½• â†’ æ¸…é™¤æŒä¹…å­˜å‚¨ + SWR ç¼“å­˜ */
  const logout = useCallback(async () => {
    setMemoryToken('');
    removeSetting(STORAGE_KEY_AUTH_TOKEN);
    removeSetting(STORAGE_KEY_AUTH_TOKEN);
    removeSetting(STORAGE_KEY_AUTH_USER);
    setSetting(STORAGE_KEY_LOGGED_OUT, '1');
    await mutate(
      { user: null, token: null, loggedOut: true },
      { revalidate: false },
    );
  }, [mutate]);

  // â”€â”€ ç™»å½•æ–¹å¼ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const loginAsGuest = useCallback(async (nickname?: string) => {
    const did = await getDeviceId();
    const result = await deviceLogin(did);
    if (nickname && nickname.trim()) {
      result.user = { ...result.user, username: nickname.trim(), nickname: nickname.trim() };
    }
    await saveSession(result);
  }, [saveSession]);

  const loginWithEmail = useCallback(async (account: string, password: string) => {
    const result = await emailLoginApi(account, password);
    await saveSession(result);
  }, [saveSession]);

  const registerEmail = useCallback(async (email: string, password: string) => {
    const result = await emailRegisterApi(email, password);
    await saveSession(result);
    logEvent(AnalyticsEvents.REGISTER, { uid: result.user.id });
  }, [saveSession]);

  const loginWithPlatform = useCallback(async (ns: number, phone: string) => {
    const result = await platformLoginApi(ns, phone);
    await saveSession(result);
  }, [saveSession]);

  // â”€â”€ èµ„æ–™ä¿®æ”¹ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const editProfile = useCallback(async (payload: { nickname: string; bio?: string }) => {
    const next = await updateProfileApi(payload);
    await patchUser(next);
  }, [patchUser]);

  const setUsername = useCallback(async (username: string) => {
    const next = await setUsernameApi(username);
    await patchUser(next);
  }, [patchUser]);

  const setPassword = useCallback(async (password: string) => {
    const next = await setPasswordApi(password);
    await patchUser(next);
  }, [patchUser]);

  const updateEmail = useCallback(async (email: string) => {
    const next = await updateEmailApi(email);
    await patchUser(next);
  }, [patchUser]);

  const bindEmail = useCallback(async (email: string, password: string) => {
    const next = await bindEmailApi(email, password);
    await patchUser(next);
  }, [patchUser]);

  const unbindEmail = useCallback(async (password: string) => {
    const next = await unbindEmailApi(password);
    await patchUser(next);
  }, [patchUser]);

  /** åˆ·æ–°å½“å‰ç”¨æˆ·ä¿¡æ¯ï¼šç”¨å·²æœ‰ token è°ƒ /user/me æ‹¿æœ€æ–°æ•°æ®ï¼Œä¸ä¼šåˆ‡æ¢è´¦å· */
  async function refreshUser() {
    if (!token) return;
    const latest = await fetchCurrentUser();
    if (latest.entryIdrBonus?.amount) {
      setPendingEntryIdrPopup(latest.entryIdrBonus.amount);
    }
    await patchUser(latest.user);
  }

  return {
    // çŠ¶æ€
    user,
    token,
    isGuest,
    isLoggedOut,
    loading: isLoading,

    // æ ¸å¿ƒæ“ä½œ
    saveSession,
    patchUser,
    logout,

    // ç™»å½•
    loginAsGuest,
    loginWithEmail,
    registerEmail,
    loginWithPlatform,

    // èµ„æ–™
    editProfile,
    updateProfile: editProfile,
    setUsername,
    setPassword,
    updateEmail,
    bindEmail,
    unbindEmail,

    // åˆ·æ–°ç”¨æˆ·ä¿¡æ¯ï¼ˆä¸åˆ‡æ¢è´¦å·ï¼‰
    refreshUser,
    // å…¼å®¹æ—§ useAuth å‘½åï¼ˆæ¸¸å®¢é‡æ–°ç™»å½•ï¼‰
    refresh: loginAsGuest,
  };
}

