import type { ConnectCallbacks, JoinLeaveHandler, MessageHandler, PublicationContext } from '@/shared/types/ws_message';

export type { ConnectCallbacks, JoinLeaveHandler, MessageHandler } from '@/shared/types/ws_message';

let callbacks: ConnectCallbacks = {};
const channelHandlers = new Map<string, Set<MessageHandler>>();

export function connect(_token: string, _wsUrl?: string, cb?: ConnectCallbacks): null {
  callbacks = cb ?? {};
  callbacks.onConnected?.();
  return null;
}

export function subscribe(_channelName: string): null {
  return null;
}

export function subscribeAll(_channelNames: string[]): void {}

export function onChannelMessage(channelName: string, handler: MessageHandler): () => void {
  let handlers = channelHandlers.get(channelName);
  if (!handlers) {
    handlers = new Set();
    channelHandlers.set(channelName, handlers);
  }
  handlers.add(handler);
  return () => {
    handlers?.delete(handler);
    if (handlers?.size === 0) channelHandlers.delete(channelName);
  };
}

export async function history(_channelName: string, _limit: number = 10): Promise<PublicationContext[]> {
  return [];
}

export async function publish(_channelName: string, _data: unknown): Promise<void> {}

export function disconnect() {
  callbacks = {};
  channelHandlers.clear();
}

export function getClient(): null {
  return null;
}

export async function getPresenceStats(_channelName: string): Promise<{ numClients: number; numUsers: number }> {
  return { numClients: 0, numUsers: 0 };
}

export function onJoinLeave(_channelName: string, _onJoin: JoinLeaveHandler, _onLeave: JoinLeaveHandler): () => void {
  return () => {};
}

