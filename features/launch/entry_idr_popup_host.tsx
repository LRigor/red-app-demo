/**
 * Host for the startup reward popup.
 */
import { useCallback, useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';

import { openWallet } from '@/shared/consts/navigation';

import {
  clearPendingEntryIdrPopup,
  getPendingEntryIdrPopup,
  subscribePendingEntryIdrPopup,
} from './entry_idr_popup_pending';
import ViewEntryIdrModal from './view_entry_idr_modal';

export default function EntryIdrPopupHost() {
  const pending = useSyncExternalStore(
    subscribePendingEntryIdrPopup,
    getPendingEntryIdrPopup,
    () => null,
  );

  const dismiss = useCallback(() => clearPendingEntryIdrPopup(), []);

  const goWithdraw = useCallback(() => {
    clearPendingEntryIdrPopup();
    openWallet();
  }, []);

  if (!pending) return null;

  return (
    <View style={styles.root} pointerEvents="box-none">
      <ViewEntryIdrModal amount={pending.amount} onCta={goWithdraw} onDismiss={dismiss} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 995,
  },
});
