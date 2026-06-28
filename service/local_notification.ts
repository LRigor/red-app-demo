import { STORAGE_KEY_NOTIFY_ENABLED } from '@/shared/consts/storage_keys';
import { getSetting, setSetting } from '@/service/db/settings_repo';

export async function requestPermission() {
  return false;
}

export function isNotifyEnabled(): boolean {
  return getSetting(STORAGE_KEY_NOTIFY_ENABLED) !== 'false';
}

export function setNotifyEnabled(enabled: boolean) {
  setSetting(STORAGE_KEY_NOTIFY_ENABLED, enabled ? 'true' : 'false');
}

export async function sendLocalNotification(_title: string, _body: string, _data?: Record<string, any>) {}

export function setupNotificationClickHandler() {
  return () => {};
}

export async function notify(_title: string, _body: string, _data?: Record<string, any>) {}

