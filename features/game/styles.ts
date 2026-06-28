/** 活动订单状态 → i18n key + 颜色 */
export const ORDER_STATUS_MAP: Record<number, { key: string; color: string }> = {
  0: { key: 'orderStatusPending', color: '#F59E0B' },
  1: { key: 'orderStatusDone', color: '#10B981' },
  2: { key: 'orderStatusClaimed', color: '#3B82F6' },
  [-1]: { key: 'orderStatusExpired', color: '#6B7280' },
};

/** 活动详情页布局（NativeWind className），由 activity_detail 使用 */
export const ACTIVITY_DETAIL = {
  flex1: 'flex-1',
  center: 'flex-1 items-center justify-center',
  row: 'flex-row items-center',
  rowBetween: 'flex-row items-center justify-between',
  bannerGradient: 'flex-1 justify-between',
  backBtnLight: 'h-9 w-9 items-center justify-center rounded-full',
  liveBadge: 'rounded-[10px] px-1.5 py-0.5',
  liveBadgeText: 'text-[9px] font-semibold',
  cardBorder: 'rounded-xl p-3',
  tableBorder: 'rounded-xl overflow-hidden',
  tableHeader: 'flex-row border-b border-border px-3 py-2',
  thLeft: 'flex-1 text-[11px] font-semibold',
  thCenter: 'w-[72px] text-center text-[11px] font-semibold',
  thRight: 'w-[60px] text-right text-[11px] font-semibold',
  tableRow: 'flex-row items-center px-3 py-2',
  rewardCol: 'w-[72px] items-center',
  rewardBadge: 'flex-row items-center rounded-md px-2 py-[3px]',
  rechargeBtn: 'mt-2.5 overflow-hidden rounded-[10px]',
  rechargeBtnInner: 'flex-row items-center justify-center py-2.5',
  ruleRow: 'mb-1.5 flex-row',
  rewardEntry: 'flex-row items-center justify-between rounded-xl px-3.5 py-3',
  claimContainer: 'absolute inset-x-0 bottom-0 px-5 pt-3',
  claimBtn: 'overflow-hidden rounded-[14px]',
  claimGradient: 'flex-row items-center justify-center py-3.5',
  shimmer: 'absolute bottom-0 top-0 w-[60px]',
} as const;
