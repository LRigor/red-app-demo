import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import useSWR from 'swr';
import { Stack } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { SWR_WALLET_INFO } from '@/shared/consts/swr_keys';
import { fetchWalletInfo } from '@/service/api/api_wallet';
import { useLanguage } from '@/shared/hooks/use_language';

export default function WalletPage() {
  const { t } = useLanguage();
  const { data, isLoading } = useSWR(SWR_WALLET_INFO, fetchWalletInfo);
  const idr = data?.idr ?? 0;
  const props = data?.danaBalance ?? 0;
  const frozen = data?.freeze ?? 0;
  const threshold = data?.idrWithdrawThreshold ?? 0;

  return (
    <View className="flex-1" style={{ backgroundColor: '#fff7ed' }}>
      <Stack.Screen options={{ title: t.wallet.title }} />
      <LinearGradient
        colors={['#fff7ed', '#fdf2f8', '#eef2ff']}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
      />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 28, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <View className="mb-4">
          <Text className="text-3xl font-black" style={{ color: '#7c2d12' }}>{t.wallet.title}</Text>
          <Text className="text-sm font-semibold mt-1" style={{ color: '#be123c' }}>{t.wallet.mockHint}</Text>
        </View>

        <LinearGradient
          colors={['#fb7185', '#f97316', '#facc15']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="rounded-[30px] overflow-hidden"
          style={{ padding: 2 }}
        >
          <View className="rounded-[28px] p-5 overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.18)' }}>
            <View className="absolute -right-8 -top-10 w-32 h-32 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.22)' }} />
            <View className="absolute -left-6 bottom-4 w-20 h-20 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.16)' }} />

            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-sm font-extrabold text-white/85">{t.wallet.idrBalance}</Text>
                {isLoading ? (
                  <ActivityIndicator className="mt-6 self-start" color="#fff" />
                ) : (
                  <Text className="text-5xl font-black mt-3 text-white">
                    {idr.toLocaleString()}
                  </Text>
                )}
                <Text className="text-xs font-bold mt-2 text-white/75">IDR</Text>
              </View>
              <View className="w-16 h-16 rounded-2xl items-center justify-center bg-white/25">
                <MaterialCommunityIcons name="wallet-giftcard" size={36} color="#fff" />
              </View>
            </View>
          </View>
        </LinearGradient>

        <View className="flex-row gap-3 mt-4">
          <WalletChip icon="ticket-percent" label={t.wallet.danaPropBalance} value={props.toLocaleString()} color="#ec4899" />
          <WalletChip icon="snowflake" label={t.wallet.freeze} value={frozen.toLocaleString()} color="#06b6d4" />
        </View>

        <View className="mt-4 rounded-[24px] p-4 bg-white/80 border border-white">
          <View className="flex-row items-center">
            <View className="w-11 h-11 rounded-2xl items-center justify-center" style={{ backgroundColor: '#ede9fe' }}>
              <MaterialCommunityIcons name="cash-fast" size={24} color="#7c3aed" />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-sm font-black" style={{ color: '#312e81' }}>{t.wallet.withdraw}</Text>
              <Text className="text-xs font-semibold mt-0.5" style={{ color: '#6d28d9' }}>
                {threshold.toLocaleString()} IDR
              </Text>
            </View>
            <View className="rounded-full px-3 py-1.5" style={{ backgroundColor: '#fef3c7' }}>
              <Text className="text-xs font-black" style={{ color: '#b45309' }}>{idr >= threshold && threshold > 0 ? t.common.confirm : t.common.comingSoon}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function WalletChip({ icon, label, value, color }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string; value: string; color: string }) {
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
