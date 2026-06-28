import { API_WALLET_INFO, API_WALLET_WITHDRAW_ORDERS } from '@/shared/consts/api_paths';
import type { WalletInfo, WithdrawOrder } from '@/shared/types/wallet';

import { apiGet } from './';

export type { WalletInfo, WithdrawOrder } from '@/shared/types/wallet';

export async function fetchWalletInfo(): Promise<WalletInfo> {
  return apiGet<WalletInfo>(API_WALLET_INFO);
}

export async function fetchWithdrawOrders(page = 1, size = 5): Promise<{ list: WithdrawOrder[]; total: number }> {
  return apiGet<{ list: WithdrawOrder[]; total: number }>(API_WALLET_WITHDRAW_ORDERS, { page, size });
}
