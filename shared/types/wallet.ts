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
}

