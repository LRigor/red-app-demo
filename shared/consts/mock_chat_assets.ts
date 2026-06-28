import type { ImageSourcePropType } from 'react-native';

export const MOCK_CHAT_ICON_KEYS = [
  'mock-chat-1',
  'mock-chat-2',
  'mock-chat-3',
  'mock-chat-4',
  'mock-chat-5',
  'mock-chat-6',
  'mock-chat-7',
  'mock-chat-8',
  'mock-chat-9',
  'mock-chat-10',
] as const;

export type MockChatIconKey = (typeof MOCK_CHAT_ICON_KEYS)[number];

export const MOCK_CHAT_ICON_MAP: Record<MockChatIconKey, ImageSourcePropType> = {
  'mock-chat-1': { uri: '/chats/1png.png' },
  'mock-chat-2': { uri: '/chats/2.webp' },
  'mock-chat-3': { uri: '/chats/3.jpg' },
  'mock-chat-4': { uri: '/chats/4.jpg' },
  'mock-chat-5': { uri: '/chats/5.webp' },
  'mock-chat-6': { uri: '/chats/6.jpg' },
  'mock-chat-7': { uri: '/chats/7.jpg' },
  'mock-chat-8': { uri: '/chats/8.jpg' },
  'mock-chat-9': { uri: '/chats/9.jpg' },
  'mock-chat-10': { uri: '/chats/10.jpg' },
};

export const MOCK_CHAT_IMAGE_URIS = [
  '/chats/1png.png',
  '/chats/2.webp',
  '/chats/3.jpg',
  '/chats/4.jpg',
  '/chats/5.webp',
  '/chats/6.jpg',
  '/chats/7.jpg',
  '/chats/8.jpg',
  '/chats/9.jpg',
  '/chats/10.jpg',
] as const;
