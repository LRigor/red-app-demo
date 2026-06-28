import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as Clipboard from 'expo-clipboard';
import { PressableFeedback, Separator, Skeleton, Spinner } from 'heroui-native';
import { hapticLight } from '@/shared/utility/xhaptic'; // 按钮轻触震动
import React, { useCallback } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';


import type { Translations } from '@/shared/consts/i18n';
import { useUser } from '@/shared/hooks/use_user';
import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast';
import { useTheme } from '@/shared/hooks/use_theme';
import type { GameUserInfo } from '@/shared/types/game';
import { formatPhone } from '@/shared/utility/xphone';

interface Props {
    isBound: boolean;
    gameInfo: GameUserInfo | null;
    gt: Translations['gamePlatform'];
    refreshing?: boolean;
    onBindPress: () => void;
    onRefresh?: () => Promise<void> | void;
    onItemsPress?: () => void;
    onRedLogsPress?: () => void;
    itemCount?: number | null;
    redPacketCount?: number | null;
}

function blurActiveElementOnWeb() {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const el = document.activeElement as HTMLElement | null;
    el?.blur?.();
}

export default function GameAccountCard({
    isBound, gameInfo, gt, refreshing, onBindPress, onRefresh,
    onItemsPress, onRedLogsPress, itemCount = null, redPacketCount = null,
}: Props) {
    const { colors, isDark } = useTheme();
    const { user } = useUser();
    const toast = useAppleToast();

    const formatCount = (val: number | null) =>
        val == null ? gt.statsPlaceholder : val.toLocaleString('en-US');

    const chipBg = isDark ? 'rgba(255,255,255,0.08)' : '#F2F3F5';
    const chipCountColor = isDark ? 'rgba(255,255,255,0.4)' : '#98A2B3';
    const chipPressable = {
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderRadius: 16,
        marginRight: 8,
        backgroundColor: chipBg,
    };


    const copyToClipboard = useCallback((label: string, value: string) => {
        Clipboard.setStringAsync(value);
        toast.success(`${label}: ${value}`);
    }, [toast]);

    const handleRefreshPress = useCallback(async () => {
        if (!onRefresh) return;
        hapticLight();
        await onRefresh();
        toast.success(gt.refreshSuccess);
    }, [onRefresh, gt.refreshSuccess, toast]);

    const handleBindButtonPress = () => {
        hapticLight();
        if (!user) {
            toast.warning(gt.loginFirst);
            return;
        }
        blurActiveElementOnWeb();
        onBindPress();
    };

    return (
        <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
            <Text style={{ fontSize: 12, lineHeight: 16, fontWeight: '500', color: colors.textSecondary, marginBottom: 8 }}>
                {gt.myAccount}
            </Text>
            <View style={{ backgroundColor: colors.card, borderRadius: 12, overflow: 'hidden' }}>
                {isBound && gameInfo ? (
                    <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                        {[
                            { icon: 'account-circle-outline', color: '#6366F1', label: gt.appUid, value: String(user?.id ?? ''), copyable: true, valueColor: undefined as string | undefined },
                            { icon: 'card-account-details-outline', color: '#0EA5E9', label: gt.gameUid, value: String(gameInfo.gameUid), copyable: true, valueColor: undefined as string | undefined },
                            { icon: 'phone-outline', color: '#14B8A6', label: gt.phone, value: formatPhone(gameInfo.phone), copyable: true, valueColor: undefined as string | undefined },
                        ].map((row, i) => (
                            <View key={row.label}>
                                {i > 0 ? <Separator /> : null}
                                <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 2 }}>
                                    <View
                                        style={{ width: 28, height: 28, borderRadius: 9999, alignItems: 'center', justifyContent: 'center', backgroundColor: row.color + '15' }}>
                                        <MaterialCommunityIcons name={row.icon as React.ComponentProps<typeof MaterialCommunityIcons>['name']} size={16} color={row.color} />
                                    </View>
                                    <Text style={{ flex: 1, marginLeft: 10, fontSize: 14, lineHeight: 20, color: colors.textSecondary }}>
                                        {row.label}
                                    </Text>
                                    <Text
                                        style={{ fontSize: 14, lineHeight: 20, color: row.valueColor ?? colors.text, fontWeight: '600' }}
                                        selectable>
                                        {row.value}
                                    </Text>
                                    {row.copyable && row.value ? (
                                        <PressableFeedback
                                            onPress={() => copyToClipboard(row.label, row.value)}
                                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                            style={{ marginLeft: 6 }}>
                                            <MaterialCommunityIcons name="content-copy" size={14} color={colors.textSecondary} />
                                        </PressableFeedback>
                                    ) : null}
                                </View>
                            </View>
                        ))}
                        <Separator />
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            bounces
                            contentContainerStyle={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                paddingVertical: 6,
                                paddingRight: 8,
                            }}>
                            <PressableFeedback
                                onPress={() => { hapticLight(); onItemsPress?.(); }}
                                style={chipPressable}>
                                <MaterialCommunityIcons name="package-variant" size={15} color="#6366F1" />
                                <Text style={{ marginLeft: 5, fontSize: 13, lineHeight: 17, fontWeight: '400', color: colors.text }} numberOfLines={1}>
                                    {gt.statsItemsLabel}
                                </Text>
                                <Text style={{ marginLeft: 4, fontSize: 11, lineHeight: 15, fontWeight: '400', color: chipCountColor }} numberOfLines={1}>
                                    {formatCount(itemCount)}
                                </Text>
                            </PressableFeedback>
                            <PressableFeedback
                                onPress={() => { hapticLight(); onRedLogsPress?.(); }}
                                style={{ ...chipPressable, marginRight: 0 }}>
                                <MaterialCommunityIcons name="gift-outline" size={15} color="#EA580C" />
                                <Text style={{ marginLeft: 5, fontSize: 13, lineHeight: 17, fontWeight: '400', color: colors.text }} numberOfLines={1}>
                                    {gt.statsRedLabel}
                                </Text>
                                <Text style={{ marginLeft: 4, fontSize: 11, lineHeight: 15, fontWeight: '400', color: chipCountColor }} numberOfLines={1}>
                                    {formatCount(redPacketCount)}
                                </Text>
                            </PressableFeedback>
                        </ScrollView>
                        {onRefresh && (
                            <>
                                <Separator style={{ marginVertical: 8 }} />
                                <PressableFeedback
                                    isDisabled={refreshing}
                                    onPress={handleRefreshPress}
                                    style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 6, opacity: refreshing ? 0.6 : 1 }}>
                                    {refreshing ? (
                                        <Spinner size="sm" color={colors.textSecondary} style={{ marginRight: 6 }} />
                                    ) : (
                                        <MaterialCommunityIcons name="refresh" size={18} color={colors.textSecondary} style={{ marginRight: 6 }} />
                                    )}
                                    <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textSecondary }}>{gt.refreshInfo}</Text>
                                </PressableFeedback>
                            </>
                        )}
                    </View>
                ) : isBound ? (
                    <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                        {[0, 1, 2, 3, 4].map((i) => (
                            <View key={i}>
                                {i > 0 ? <Separator /> : null}
                                <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 2 }}>
                                    <Skeleton isLoading className="w-7 h-7 rounded-full" />
                                    <Skeleton isLoading className="flex-1 h-4 rounded-md ml-2.5" />
                                    <Skeleton isLoading className="w-20 h-4 rounded-md" />
                                </View>
                            </View>
                        ))}
                    </View>
                ) : (
                    <View style={{ paddingHorizontal: 16, paddingVertical: 24, alignItems: 'center' }}>
                        <MaterialCommunityIcons name="link-variant-off" size={36} color={colors.textSecondary} />
                        <Text style={{ marginTop: 12, marginBottom: 16, fontSize: 14, lineHeight: 20, color: colors.textSecondary }}>
                            {gt.notBoundHint}
                        </Text>
                        <PressableFeedback
                            onPress={handleBindButtonPress}
                            style={
                                isDark
                                    ? { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: colors.primary }
                                    : { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: colors.primary }
                            }>
                            <MaterialCommunityIcons name="link-variant" size={18} color={isDark ? colors.primary : '#fff'} style={{ marginRight: 6 }} />
                            <Text style={{ fontSize: 14, fontWeight: '600', color: isDark ? colors.primary : '#fff' }}>{gt.bindNow}</Text>
                        </PressableFeedback>
                    </View>
                )}
            </View>
        </View>
    );
}
