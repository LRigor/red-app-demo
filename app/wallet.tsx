import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack } from 'expo-router';
import { PressableFeedback, Separator, Skeleton } from 'heroui-native';
import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useSWR from 'swr';

import { formatWalletAmountWithUnit } from '@/features/wallet/consts';
import { fetchWalletInfo, fetchWithdrawOrders } from '@/service/api/api_wallet';
import { useLanguage } from '@/shared/hooks/use_language';
import { openHome } from '@/shared/consts/navigation';
import type { IdrWithdrawChannelOption, WithdrawOrder } from '@/shared/types/wallet';

function WalletMetric({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  color: string;
}) {
  return (
    <View className="flex-1 rounded-[22px] p-4 bg-white/80 border border-white">
      <View className="w-10 h-10 rounded-2xl items-center justify-center" style={{ backgroundColor: `${color}1A` }}>
        <MaterialCommunityIcons name={icon} size={22} color={color} />
      </View>
      <Text className="text-xl font-black mt-3" style={{ color }}>{value}</Text>
      <Text className="text-xs font-bold mt-1" style={{ color: '#7c2d12' }} numberOfLines={1}>{label}</Text>
    </View>
  );
}

function ActionCard({
  title,
  desc,
  icon,
  accent,
  onPress,
  badgeLabel,
}: {
  title: string;
  desc: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  accent: string;
  onPress?: () => void;
  badgeLabel: string;
}) {
  return (
    <PressableFeedback onPress={onPress} className="flex-1 rounded-[22px] overflow-hidden">
      <LinearGradient
        colors={[`${accent}1A`, '#ffffff']}
        style={{ borderRadius: 22, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)' }}>
        <View className="w-12 h-12 rounded-2xl items-center justify-center" style={{ backgroundColor: `${accent}20` }}>
          <MaterialCommunityIcons name={icon} size={24} color={accent} />
        </View>
        <Text className="text-[15px] font-black mt-3" style={{ color: '#312e81' }}>{title}</Text>
        <Text className="text-xs font-semibold mt-1" style={{ color: '#7c3aed' }} numberOfLines={2}>{desc}</Text>
        <View className="mt-3 self-start rounded-full px-3 py-1.5" style={{ backgroundColor: '#fef3c7' }}>
          <Text className="text-[11px] font-black" style={{ color: '#b45309' }}>
            {badgeLabel}
          </Text>
        </View>
      </LinearGradient>
    </PressableFeedback>
  );
}

function ChannelCard({
  channel,
  fallbackHint,
  readyLabel,
}: {
  channel: IdrWithdrawChannelOption;
  fallbackHint: string;
  readyLabel: string;
}) {
  return (
    <View className="rounded-[20px] bg-white/90 border border-white px-4 py-3">
      <View className="flex-row items-center gap-3">
        <View className="w-11 h-11 rounded-2xl items-center justify-center" style={{ backgroundColor: '#ede9fe' }}>
          <MaterialCommunityIcons name={channel.key === 'dana' ? 'wallet' : channel.key === 'ovo' ? 'cash' : 'bank'} size={22} color="#7c3aed" />
        </View>
        <View className="flex-1">
          <Text className="text-[14px] font-black text-foreground" numberOfLines={1}>
            {channel.label || channel.name || channel.key}
          </Text>
          <Text className="text-[11px] text-muted" numberOfLines={2}>
            {channel.accountHint || fallbackHint}
          </Text>
        </View>
        <View className="rounded-full px-3 py-1.5" style={{ backgroundColor: '#f3e8ff' }}>
          <Text className="text-[11px] font-bold" style={{ color: '#6d28d9' }}>
            {channel.minAmount ? `${channel.minAmount.toLocaleString()}+` : readyLabel}
          </Text>
        </View>
      </View>
    </View>
  );
}

function StatusBadge({ status, t }: { status: number; t: ReturnType<typeof useLanguage>['t'] }) {
  const map: Record<number, { label: string; bg: string; fg: string }> = {
    0: { label: t.wallet.statusPending, bg: '#F59E0B18', fg: '#F59E0B' },
    1: { label: t.wallet.statusApproved, bg: '#3B82F618', fg: '#3B82F6' },
    2: { label: t.wallet.statusPaid, bg: '#22C55E18', fg: '#22C55E' },
    [-1]: { label: t.wallet.statusRejected, bg: '#EF444418', fg: '#EF4444' },
  };
  const item = map[status] ?? map[0];
  return (
    <View style={{ backgroundColor: item.bg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 }}>
      <Text style={{ fontSize: 11, fontWeight: '700', color: item.fg }}>{item.label}</Text>
    </View>
  );
}

export default function WalletPage() {
  const { t } = useLanguage();
  const { top, bottom } = useSafeAreaInsets();
  const wt = t.wallet;

  const { data: wallet, isLoading: walletLoading } = useSWR('wallet-info', fetchWalletInfo);
  const { data: withdrawOrdersRes, isLoading: ordersLoading } = useSWR('wallet-withdraw-orders', () => fetchWithdrawOrders(1, 3));

  const withdrawOrders = withdrawOrdersRes?.list ?? [];
  const bankChannels = wallet?.idrBankChannels ?? [];
  const ewalletChannels = wallet?.idrChannels ?? [];
  const bankChannelHint = wt.bankChannelHint;
  const ewalletChannelHint = wt.ewalletChannelHint;

  const quickActions = useMemo<Array<{
    title: string;
    desc: string;
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
    accent: string;
  }>>(() => ([
    { title: wt.withdrawTabPlatform, desc: wt.withdrawModePlatformDesc, icon: 'bank-transfer', accent: '#f97316' },
    { title: wt.withdrawTabIdr, desc: wt.withdrawModeIdrDesc, icon: 'wallet-outline', accent: '#ec4899' },
    { title: wt.withdrawTabDana, desc: wt.withdrawModeDanaDesc, icon: 'send', accent: '#7c3aed' },
  ]), [wt.withdrawModeDanaDesc, wt.withdrawModeIdrDesc, wt.withdrawModePlatformDesc, wt.withdrawTabDana, wt.withdrawTabIdr, wt.withdrawTabPlatform]);

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: wt.title }} />
      <LinearGradient
        colors={['#fff7ed', '#fdf2f8', '#eef2ff']}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
      />

      <ScrollView
        contentContainerStyle={{ paddingBottom: bottom + 40 }}
        showsVerticalScrollIndicator>
        <View style={{ paddingTop: top + 12 }} className="px-4">
          <PressableFeedback onPress={openHome} className="self-start rounded-full px-3 py-2 mb-3" style={{ backgroundColor: 'rgba(255,255,255,0.75)' }}>
            <Text className="text-xs font-black" style={{ color: '#7c2d12' }}>{wt.title}</Text>
          </PressableFeedback>

          <Text className="text-3xl font-black" style={{ color: '#7c2d12' }}>{wt.title}</Text>
          <Text className="text-sm font-semibold mt-1" style={{ color: '#be123c' }}>{wt.mockHint}</Text>
        </View>

        <View className="px-4 mt-4">
          <LinearGradient
            colors={['#fb7185', '#f97316', '#facc15']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="rounded-[30px] overflow-hidden"
            style={{ padding: 2 }}>
            <View className="rounded-[28px] p-5 overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.18)' }}>
              <View className="absolute -right-8 -top-10 w-32 h-32 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.22)' }} />
              <View className="absolute -left-6 bottom-4 w-20 h-20 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.16)' }} />

              <View className="flex-row items-center justify-between">
                <View className="flex-1 pr-3">
                  <Text className="text-sm font-extrabold text-white/85">{wt.idrBalance}</Text>
                  {walletLoading ? (
                    <Skeleton isLoading className="w-36 h-12 rounded-md mt-3" />
                  ) : (
                    <Text className="text-5xl font-black mt-3 text-white">
                      {wallet ? formatWalletAmountWithUnit(wallet.idr) : '0 IDR'}
                    </Text>
                  )}
                  <Text className="text-xs font-bold mt-2 text-white/75">IDR</Text>
                </View>
                <View className="w-16 h-16 rounded-2xl items-center justify-center bg-white/25">
                  <MaterialCommunityIcons name="wallet-giftcard" size={36} color="#fff" />
                </View>
              </View>

              <View className="flex-row gap-3 mt-4">
                <View className="flex-1 rounded-2xl px-3 py-2 bg-white/20">
                  <Text className="text-[11px] font-semibold text-white/75">{wt.basicInfo}</Text>
                  <Text className="text-sm font-black text-white mt-1">{wallet?.totalTopUp?.toLocaleString() ?? '0'} IDR</Text>
                </View>
                <View className="flex-1 rounded-2xl px-3 py-2 bg-white/20">
                  <Text className="text-[11px] font-semibold text-white/75">{wt.totalWithdraw}</Text>
                  <Text className="text-sm font-black text-white mt-1">{wallet?.totalWithdraw?.toLocaleString() ?? '0'} IDR</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>

        <View className="px-4 mt-4">
          <View className="flex-row gap-3">
            <WalletMetric
              icon="ticket-percent"
              label={wt.danaPropBalance}
              value={`${wallet?.danaBalance ?? 0} ${wt.withdrawPropUnit}`}
              color="#ec4899"
            />
            <WalletMetric
              icon="snowflake"
              label={wt.freeze}
              value={formatWalletAmountWithUnit(wallet?.freeze ?? 0)}
              color="#06b6d4"
            />
          </View>
        </View>

        <View className="px-4 mt-4">
          <View className="rounded-[24px] p-4 bg-white/80 border border-white">
            <View className="flex-row items-center mb-3">
              <View className="w-11 h-11 rounded-2xl items-center justify-center" style={{ backgroundColor: '#ede9fe' }}>
                <MaterialCommunityIcons name="cash-fast" size={24} color="#7c3aed" />
              </View>
              <View className="flex-1 ml-3">
                <Text className="text-sm font-black" style={{ color: '#312e81' }}>{wt.withdraw}</Text>
                <Text className="text-xs font-semibold mt-0.5" style={{ color: '#6d28d9' }}>
                  {wallet?.idrWithdrawThreshold ? `${wallet.idrWithdrawThreshold.toLocaleString()} IDR` : 'IDR'}
                </Text>
              </View>
              <View className="rounded-full px-3 py-1.5" style={{ backgroundColor: '#fef3c7' }}>
                <Text className="text-xs font-black" style={{ color: '#b45309' }}>
                  {(wallet?.idr ?? 0) >= (wallet?.idrWithdrawThreshold ?? 0) && (wallet?.idrWithdrawThreshold ?? 0) > 0 ? t.common.confirm : t.common.comingSoon}
                </Text>
              </View>
            </View>

            <View className="flex-row flex-wrap gap-3">
              {quickActions.map((item) => (
                <View key={item.title} className="w-[48%]">
                  <ActionCard {...item} onPress={() => {}} badgeLabel={t.common.comingSoon} />
                </View>
              ))}
            </View>
          </View>
        </View>

        <View className="px-4 mt-5">
          <Text className="text-[15px] font-black mb-3" style={{ color: '#312e81' }}>{wt.withdrawChannelBank}</Text>
          <View className="gap-3">
            {walletLoading ? (
              [0, 1].map((i) => (
                <View key={i} className="rounded-[20px] bg-white/90 border border-white px-4 py-3">
                  <Skeleton isLoading className="w-full h-12 rounded-xl" />
                </View>
              ))
            ) : (
              (bankChannels.length > 0 ? bankChannels : [
                { key: 'bca', label: 'BCA', accountHint: bankChannelHint, minAmount: 50000 },
                { key: 'mandiri', label: 'Mandiri', accountHint: bankChannelHint, minAmount: 50000 },
              ]).map((channel, index) => (
                <View key={`${channel.key}-${index}`}>
                  <ChannelCard channel={channel as IdrWithdrawChannelOption} fallbackHint={bankChannelHint} readyLabel={wt.channelReady} />
                </View>
              ))
            )}
          </View>
        </View>

        <View className="px-4 mt-5">
          <Text className="text-[15px] font-black mb-3" style={{ color: '#312e81' }}>{wt.withdrawChannelEwallet}</Text>
          <View className="gap-3">
            {walletLoading ? (
              [0, 1].map((i) => (
                <View key={i} className="rounded-[20px] bg-white/90 border border-white px-4 py-3">
                  <Skeleton isLoading className="w-full h-12 rounded-xl" />
                </View>
              ))
            ) : (
              (ewalletChannels.length > 0 ? ewalletChannels : [
                { key: 'dana', label: 'DANA', accountHint: ewalletChannelHint, minAmount: 50000 },
                { key: 'ovo', label: 'OVO', accountHint: ewalletChannelHint, minAmount: 50000 },
              ]).map((channel, index) => (
                <View key={`${channel.key}-${index}`}>
                  <ChannelCard channel={channel as IdrWithdrawChannelOption} fallbackHint={ewalletChannelHint} readyLabel={wt.channelReady} />
                </View>
              ))
            )}
          </View>
        </View>

        <View className="px-4 mt-5">
          <View className="flex-row items-center mb-3">
            <Text className="text-[15px] font-black flex-1" style={{ color: '#312e81' }}>{wt.withdrawRecords}</Text>
            <Text className="text-[12px] font-semibold" style={{ color: '#7c3aed' }}>{wt.viewAll}</Text>
          </View>

          <View className="rounded-[24px] overflow-hidden bg-white/85 border border-white">
            {ordersLoading ? (
              [0, 1, 2].map((i) => (
                <View key={i} className="px-4 py-4">
                  <Skeleton isLoading className="w-32 h-5 rounded-md" />
                  <Skeleton isLoading className="w-48 h-3 rounded-md mt-2" />
                </View>
              ))
            ) : withdrawOrders.length > 0 ? (
              withdrawOrders.map((order: WithdrawOrder, index) => (
                <View key={order.id}>
                  {index > 0 && <Separator />}
                  <View className="px-4 py-4">
                    <View className="flex-row items-center gap-2">
                      <Text className="text-[15px] font-black" style={{ color: '#111827' }}>
                        -{formatWalletAmountWithUnit(order.amount)}
                      </Text>
                      <StatusBadge status={order.status} t={t} />
                    </View>
                    <Text className="text-[12px] mt-1" style={{ color: '#6b7280' }} numberOfLines={2}>
                      {order.remark || order.platformName || order.withdrawChannel || wt.withdraw}
                    </Text>
                    <Text className="text-[11px] mt-1" style={{ color: '#9ca3af' }}>
                      {order.createdAt}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <View className="items-center py-10">
                <MaterialCommunityIcons name="clipboard-text-off-outline" size={44} color="#9ca3af" />
                <Text className="text-sm mt-2" style={{ color: '#9ca3af' }}>{wt.noOrders}</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
