import { IS_WEB } from '@/shared/consts/platform';

export const DEV_TAP_COUNT = 5;
export const DEV_TAP_WINDOW = 3000;

export function getAppVersion(): string {
  if (__DEV__) return 'DEV';
  if (IS_WEB) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Constants = require('expo-constants').default;
    return Constants.expoConfig?.version ?? '?';
  }
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const Application = require('expo-application');
  return Application.nativeApplicationVersion ?? '?';
}

export const DEVICE_ID_KEY = 'device_unique_id';

