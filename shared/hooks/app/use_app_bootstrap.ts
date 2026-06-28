import { useEffect } from 'react';

import { DEFAULT_CHANNEL_TYPES } from '@/shared/consts/channel';
import { useUser } from '@/shared/hooks/use_user';
import { useWsStore } from '@/shared/hooks/ws/ws_store';
import { fetchChannelSubscriptions } from '@/service/api/api_channel';
import { upsertDialogs } from '@/service/db/dialog_repo';

export function useAppBootstrap() {
  const { token, isLoggedOut } = useUser();

  useEffect(() => {
    if (!token || isLoggedOut) return;

    const wsApi = useWsStore.getState();
    let cancelled = false;
    wsApi.setChannelsLoading(true);
    wsApi.setChannelsError(null);

    (async () => {
      try {
        const { list } = await fetchChannelSubscriptions([...DEFAULT_CHANNEL_TYPES]);
        if (cancelled) return;
        wsApi.setChannels(list ?? []);
        const dialogItems = (list ?? []).map((ch) => ({
          peerType: 1 as const,
          peerId: ch.id,
          name: ch.name,
          icon: ch.icon,
          cfChannel: ch.cfChannel,
          pinned: false,
          muted: false,
          unreadCount: 0,
          lastMsg: ch.lastMsg ?? null,
          channelType: ch.type,
          ns: ch.ns,
          description: ch.description,
        }));
        upsertDialogs(dialogItems).catch(() => {});
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load channels';
        if (!cancelled) wsApi.setChannelsError(msg);
      } finally {
        if (!cancelled) wsApi.setChannelsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, isLoggedOut]);
}

