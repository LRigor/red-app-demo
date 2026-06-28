const MOCK_ROOT = 'mock.local';

type RootChangeHandler = (from: string, to: string, reason: string) => void;
type LastSwap = { from: string; to: string; at: number; reason: string };

export function getActiveRoot(): string {
  return MOCK_ROOT;
}

export function getActiveApiBase(): string {
  return '';
}

export function getActiveWsUrl(): string {
  return '';
}

export function getCombinedRoots(): string[] {
  return [MOCK_ROOT];
}

export function getDiscoveredRoots(): string[] {
  return [];
}

export function getDiscoveryVersion(): number {
  return 0;
}

export function getLastSwap(): LastSwap | null {
  return null;
}

export function getBrokenRoots(): string[] {
  return [];
}

export function onActiveRootChange(_handler?: RootChangeHandler): () => void {
  return () => {};
}

export function markRootBroken(): void {}

export async function probeAndSwap(): Promise<boolean> {
  return false;
}

export async function bootProbeEndpoints(): Promise<void> {}

export function setDiscoveredRoots(): void {}
