export interface IdrWithdrawChannelOption {
  key: string;
  name?: string;
  label?: string;
  minAmount?: number;
  maxAmount?: number;
  accountPlaceholder?: string;
  accountHint?: string;
  icon?: string;
}

export interface WithdrawOrder {
  id: string;
  ns: number;
  uid: number;
  username: string;
  amount: number;
  type: number;
  platformUserId: string;
  templateId: number;
  status: number;
  reviewAdminId: number;
  reviewRemark: string;
  reviewAt: string | null;
  topupOrderId: string | null;
  walletChangeLogId: string | null;
  remark: string;
  danaWalletAccount: string;
  withdrawChannel?: string;
  withdrawAccount?: string;
  platformName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WalletInfo {
  balance: number;
  idr: number;
  totalTopUp: number;
  totalWithdraw: number;
  freeze: number;
  danaBalance: number;
  danaWithdrawableAmount?: number;
  danaCouponAmounts?: number[];
  idrWithdrawThreshold?: number;
  idrChannels?: IdrWithdrawChannelOption[];
  idrBankChannels?: IdrWithdrawChannelOption[];
}
