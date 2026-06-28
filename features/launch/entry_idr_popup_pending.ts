/**
 * Startup reward popup state.
 */

export type EntryIdrPopupPending = { amount: number } | null;

let pending: EntryIdrPopupPending = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function setPendingEntryIdrPopup(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) return;
  pending = { amount };
  notify();
}

export function clearPendingEntryIdrPopup() {
  if (!pending) return;
  pending = null;
  notify();
}

export function getPendingEntryIdrPopup(): EntryIdrPopupPending {
  return pending;
}

export function subscribePendingEntryIdrPopup(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
