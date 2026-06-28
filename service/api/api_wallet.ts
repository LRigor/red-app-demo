import { API_WALLET_INFO } from '@/shared/consts/api_paths';
import type { WalletInfo } from '@/shared/types/wallet';

import { apiGet } from './';

export type { WalletInfo } from '@/shared/types/wallet';

export async function fetchWalletInfo(): Promise<WalletInfo> {
  return apiGet<WalletInfo>(API_WALLET_INFO);
}

