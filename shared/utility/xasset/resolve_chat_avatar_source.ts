import type { ImageSourcePropType } from 'react-native';

import { MOCK_CHAT_ICON_MAP, type MockChatIconKey } from '@/shared/consts/mock_chat_assets';

const MOCK_CHAT_FALLBACKS = Object.values(MOCK_CHAT_ICON_MAP);

export function isMockChatIconKey(value: string): value is MockChatIconKey {
  return Object.prototype.hasOwnProperty.call(MOCK_CHAT_ICON_MAP, value);
}

export function resolveChatAvatarSource(icon?: string | null): ImageSourcePropType | undefined {
  if (!icon) return MOCK_CHAT_FALLBACKS[0];
  if (isMockChatIconKey(icon)) return MOCK_CHAT_ICON_MAP[icon];
  if (icon.startsWith('http://') || icon.startsWith('https://') || icon.startsWith('/')) {
    return { uri: icon };
  }
  const hash = Array.from(icon).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return MOCK_CHAT_FALLBACKS[hash % MOCK_CHAT_FALLBACKS.length];
}
