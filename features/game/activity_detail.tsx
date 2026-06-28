import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // Material Design 图标
import { LinearGradient } from 'expo-linear-gradient'; // 渐变背景
import { Skeleton } from 'heroui-native'; // 骨架屏
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Easing, ImageBackground, Platform, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // 安全区距离

import { ACTIVITY_DETAIL } from '@/features/game/styles'; // 活动详情页 Tailwind 布局
import { shadow, textShadow } from '@/shared/utility/xstyle/shadow';
import { formatCount, formatMoney } from '@/features/game/use_activity_detail'; // 数量/金额格式化
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { useTheme } from '@/shared/hooks/use_theme'; // 主题色
import type { ActivityDetailState } from '@/shared/types/game';

export default function ActivityDetailSkinDefault({ detail, loading, refreshing, claiming, config, onRefresh, handleClaimReward, handleViewOrders, handleBackPress, handleRecharge }: ActivityDetailState) {
    const insets = useSafeAreaInsets();
    const { t } = useLanguage();
    const { colors } = useTheme();
    const gt = t.gamePlatform;

    return (
        <View className={`${ACTIVITY_DETAIL.flex1} bg-background`}>
            {loading ? (
                <View style={{ flex: 1, paddingTop: insets.top }}>
                    <Skeleton isLoading className="w-full h-[260px] rounded-none" />
                    <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
                        <Skeleton isLoading className="w-48 h-7 rounded-lg" />
                        <View style={{ flexDirection: 'row', marginTop: 12, gap: 16 }}>
                            <Skeleton isLoading className="w-24 h-4 rounded-md" />
                            <Skeleton isLoading className="w-24 h-4 rounded-md" />
                        </View>
                    </View>
                    <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
                        <View style={{ backgroundColor: colors.card, borderRadius: 12, padding: 12 }}>
                            <Skeleton isLoading className="w-full h-4 rounded-md" />
                            <Skeleton isLoading className="w-3/4 h-4 rounded-md mt-2" />
                            <Skeleton isLoading className="w-1/2 h-4 rounded-md mt-2" />
                        </View>
                    </View>
                    <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
                        <View style={{ backgroundColor: colors.card, borderRadius: 12, overflow: 'hidden' }}>
                            {[0, 1, 2, 3].map((i) => (
                                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10 }}>
                                    <Skeleton isLoading className="flex-1 h-4 rounded-md" />
                                    <Skeleton isLoading className="w-16 h-5 rounded-md mx-3" />
                                    <Skeleton isLoading className="w-12 h-4 rounded-md" />
                                </View>
                            ))}
                        </View>
                    </View>
                </View>
            ) : !detail ? (
                <View className={ACTIVITY_DETAIL.center}>
                    <Text style={{ color: colors.textSecondary }}>{gt.loadFailed}</Text>
                </View>
            ) : (
                <>
                    <ScrollView
                        className={ACTIVITY_DETAIL.flex1}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}>

                        {/* 顶部 Banner */}
                        {detail.cover ? (
                            <ImageBackground source={{ uri: detail.cover }} style={{ height: 260 }}>
                                <LinearGradient
                                    colors={['rgba(0,0,0,0.35)', 'transparent', 'rgba(0,0,0,0.75)']}
                                    className={ACTIVITY_DETAIL.bannerGradient}>
                                    <View className="flex-row items-center justify-between px-4" style={{ paddingTop: insets.top + 8 }}>
                                        <TouchableOpacity onPress={handleBackPress} className="w-9 h-9 rounded-full items-center justify-center bg-black/40">
                                            <MaterialCommunityIcons name="arrow-left" size={22} color="#FFFFFF" />
                                        </TouchableOpacity>
                                        <View className="rounded-[10px] px-1.5 py-0.5" style={{ backgroundColor: colors.primary + '30' }}>
                                            <Text className="text-[9px] font-semibold" style={{ color: colors.primary }}>{gt.activityLive}</Text>
                                        </View>
                                    </View>
                                    <View className="p-4">
                                        <View className="flex-row items-center flex-wrap gap-2">
                                            <Text className="text-2xl font-bold" style={{ color: colors.primary, ...textShadow({ color: 'rgba(0,0,0,0.6)', offsetY: 1, radius: 4 }) }}>{detail.name}</Text>
                                            {detail.no > 0 ? (
                                                <View style={{
                                                    backgroundColor: 'rgba(0,0,0,0.45)',
                                                    paddingHorizontal: 10,
                                                    paddingVertical: 4,
                                                    borderRadius: 10,
                                                    borderWidth: 1,
                                                    borderColor: 'rgba(255,255,255,0.28)',
                                                }}>
                                                    <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 }}>
                                                        #{detail.no}
                                                    </Text>
                                                </View>
                                            ) : null}
                                        </View>
                                        <View className="mt-3 flex-row items-center border-t border-white/10 pt-2.5">
                                            <View className="flex-row items-center mr-4">
                                                <MaterialCommunityIcons name="account-group-outline" size={14} color="rgba(255,255,255,0.6)" />
                                                <Text className="text-xs ml-1" style={{ color: 'rgba(255,255,255,0.6)' }}>{gt.participants} {formatCount(detail.participantCount ?? 0)}</Text>
                                            </View>
                                            <View className="flex-row items-center mr-4">
                                                <MaterialCommunityIcons name="fire" size={14} color="#F59E0B" />
                                                <Text className="text-xs ml-1" style={{ color: 'rgba(255,255,255,0.6)' }}>{gt.totalClaims} {formatCount(detail.totalClaimCount ?? 0)}</Text>
                                            </View>
                                            {(detail.startAt || detail.endAt) && (
                                                <View className="flex-row items-center ml-auto">
                                                    <MaterialCommunityIcons name="clock-outline" size={13} color="rgba(255,255,255,0.6)" />
                                                    <Text className="text-[11px] ml-1" style={{ color: 'rgba(255,255,255,0.6)' }}>{detail.startAt?.slice(0, 10)} ~ {detail.endAt?.slice(0, 10)}</Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                </LinearGradient>
                            </ImageBackground>
                        ) : (
                            <View style={{ paddingTop: insets.top }}>
                                <View className={`${ACTIVITY_DETAIL.rowBetween} px-4 py-3`}>
                                    <TouchableOpacity onPress={handleBackPress} className={`${ACTIVITY_DETAIL.backBtnLight} bg-card`}>
                                        <MaterialCommunityIcons name="arrow-left" size={22} color={colors.text} />
                                    </TouchableOpacity>
                                    <View className={`${ACTIVITY_DETAIL.liveBadge} bg-primary/10`}>
                                        <Text className={`${ACTIVITY_DETAIL.liveBadgeText} text-primary`}>{gt.activityLive}</Text>
                                    </View>
                                </View>
                                <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                                        <Text style={{ fontSize: 24, lineHeight: 32, fontWeight: '700', color: colors.text }}>{detail.name}</Text>
                                        {detail.no > 0 ? (
                                            <View style={{
                                                backgroundColor: colors.primary + '18',
                                                paddingHorizontal: 10,
                                                paddingVertical: 4,
                                                borderRadius: 10,
                                                borderWidth: 1,
                                                borderColor: colors.primary + '40',
                                            }}>
                                                <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '800', letterSpacing: 0.5 }}>
                                                    #{detail.no}
                                                </Text>
                                            </View>
                                        ) : null}
                                    </View>
                                    <View className={`${ACTIVITY_DETAIL.row} mt-3 border-t border-border pt-2.5`}>
                                        <View className={`${ACTIVITY_DETAIL.row} mr-4`}>
                                            <MaterialCommunityIcons name="account-group-outline" size={14} color={colors.textSecondary} />
                                            <Text style={{ fontSize: 12, marginLeft: 4, color: colors.textSecondary }}>{gt.participants} {formatCount(detail.participantCount ?? 0)}</Text>
                                        </View>
                                        <View className={`${ACTIVITY_DETAIL.row} mr-4`}>
                                            <MaterialCommunityIcons name="fire" size={14} color="#F59E0B" />
                                            <Text style={{ fontSize: 12, marginLeft: 4, color: colors.textSecondary }}>{gt.totalClaims} {formatCount(detail.totalClaimCount ?? 0)}</Text>
                                        </View>
                                        {(detail.startAt || detail.endAt) && (
                                            <View className={`${ACTIVITY_DETAIL.row} ml-auto`}>
                                                <MaterialCommunityIcons name="clock-outline" size={13} color={colors.textSecondary} />
                                                <Text style={{ fontSize: 11, marginLeft: 4, color: colors.textSecondary }}>{detail.startAt?.slice(0, 10)} ~ {detail.endAt?.slice(0, 10)}</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </View>
                        )}

                        {/* 活动描述 */}
                        {detail.description ? (
                            <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
                                <View className={`${ACTIVITY_DETAIL.cardBorder} bg-card`}>
                                    <Text style={{ fontSize: 14, lineHeight: 24, color: colors.text }}>{detail.description}</Text>
                                </View>
                            </View>
                        ) : null}

                        {/* 充值档位表格 */}
                        {config?.award && config.award.length > 0 && (
                            <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
                                <View className={`${ACTIVITY_DETAIL.row} mb-3`}>
                                    <MaterialCommunityIcons name="trophy-outline" size={18} color={colors.primary} />
                                    <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: '700', marginLeft: 6, color: colors.text }}>{gt.rechargeLevel}</Text>
                                </View>
                                <View className={`${ACTIVITY_DETAIL.tableBorder} bg-card`}>
                                    <View className={ACTIVITY_DETAIL.tableHeader}>
                                        <Text className={`${ACTIVITY_DETAIL.thLeft} text-muted`}>{gt.recharge}</Text>
                                        <Text className={`${ACTIVITY_DETAIL.thCenter} text-muted`}>{gt.reward}</Text>
                                        <Text className={`${ACTIVITY_DETAIL.thRight} text-muted`}>{gt.dailyLimit}</Text>
                                    </View>
                                    {config.award.map((tier, idx) => (
                                        <View key={tier.id} className={`${ACTIVITY_DETAIL.tableRow} ${idx < config.award!.length - 1 ? 'border-b border-border' : ''}`}>
                                            <View className={`${ACTIVITY_DETAIL.row} ${ACTIVITY_DETAIL.flex1}`}>
                                                <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{formatMoney(tier.need_money)}</Text>
                                            </View>
                                            <View className={ACTIVITY_DETAIL.rewardCol}>
                                                <View className={`${ACTIVITY_DETAIL.rewardBadge} bg-primary/10`}>
                                                    <MaterialCommunityIcons name="gift" size={14} color={colors.primary} />
                                                    <Text style={{ fontSize: 12, fontWeight: '700', marginLeft: 3, color: colors.primary }}>{tier.award_value}</Text>
                                                    <Text style={{ fontSize: 10, marginLeft: 2, color: colors.primary }}>{gt.timesUnit}</Text>
                                                </View>
                                            </View>
                                            <Text style={{ width: 70, textAlign: 'right', fontSize: 12, color: tier.today_limit_count > 0 ? colors.primary : colors.textSecondary, fontWeight: tier.today_limit_count > 0 ? '600' : '400' }}>
                                                {tier.today_limit_count > 0 ? `${tier.today_limit_count}${gt.timesUnit}/${gt.dailyLimit.charAt(0)}` : gt.noLimit}
                                            </Text>
                                        </View>
                                    ))}
                                </View>

                                {/* 去充值按钮 */}
                                {config.recharge_url ? (
                                    <TouchableOpacity activeOpacity={0.8} onPress={handleRecharge} className={ACTIVITY_DETAIL.rechargeBtn}>
                                        <LinearGradient colors={[colors.primary + '18', colors.primary + '08']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} className={ACTIVITY_DETAIL.rechargeBtnInner}>
                                            <Text style={{ fontSize: 14, marginRight: 6, color: colors.primary }}>{gt.goRecharge}</Text>
                                            <MaterialCommunityIcons name="open-in-new" size={16} color={colors.primary} />
                                        </LinearGradient>
                                    </TouchableOpacity>
                                ) : null}
                            </View>
                        )}

                        {/* 活动说明 */}
                        {config?.rules && config.rules.length > 0 && (
                            <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
                                <View className={`${ACTIVITY_DETAIL.row} mb-3`}>
                                    <MaterialCommunityIcons name="information-outline" size={18} color={colors.primary} />
                                    <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: '700', marginLeft: 6, color: colors.text }}>{gt.rulesNote}</Text>
                                </View>
                                <View className={`${ACTIVITY_DETAIL.cardBorder} bg-card`}>
                                    {config.rules.map((note, idx) => (
                                        <View key={idx} className={ACTIVITY_DETAIL.ruleRow}>
                                            <Text style={{ fontSize: 13, marginRight: 8, color: colors.primary, lineHeight: 20 }}>{idx + 1}.</Text>
                                            <Text style={{ flex: 1, fontSize: 13, color: colors.textSecondary, lineHeight: 20 }}>{note}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        )}

                        {/* 我的奖励记录入口 */}
                        <TouchableOpacity onPress={handleViewOrders} style={{ marginHorizontal: 16, marginTop: 16 }}>
                            <View className={`${ACTIVITY_DETAIL.rewardEntry} bg-card`}>
                                <View className={ACTIVITY_DETAIL.row}>
                                    <MaterialCommunityIcons name="history" size={20} color={colors.primary} />
                                    <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', marginLeft: 8, color: colors.text }}>{gt.myRewards}</Text>
                                </View>
                                <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} />
                            </View>
                        </TouchableOpacity>

                        <View style={{ height: 90 + Math.max(insets.bottom, 24) }} />
                    </ScrollView>

                    {/* 底部固定按钮 */}
                    <ClaimButton onPress={handleClaimReward} claiming={claiming} label={claiming ? gt.claiming : gt.claimReward} bottomInset={insets.bottom} />
                </>
            )}
        </View>
    );
}

/** 底部领取按钮（含呼吸动画 + 光泽扫过效果） */
function ClaimButton({ onPress, claiming, label, bottomInset }: { onPress: () => void; claiming: boolean; label: string; bottomInset: number }) {
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const shimmerAnim = useRef(new Animated.Value(-1)).current;

    useEffect(() => {
        if (claiming) { pulseAnim.setValue(1); shimmerAnim.setValue(-1); return; }
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.04, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
            ]),
        );
        const shimmer = Animated.loop(
            Animated.sequence([
                Animated.timing(shimmerAnim, { toValue: 2, duration: 2400, easing: Easing.linear, useNativeDriver: true }),
                Animated.delay(800),
                Animated.timing(shimmerAnim, { toValue: -1, duration: 0, useNativeDriver: true }),
            ]),
        );
        pulse.start();
        shimmer.start();
        return () => { pulse.stop(); shimmer.stop(); };
    }, [claiming]);

    const shimmerTranslateX = shimmerAnim.interpolate({ inputRange: [-1, 2], outputRange: [-120, 400] });

    return (
        <View className={ACTIVITY_DETAIL.claimContainer} style={{ paddingBottom: Math.max(bottomInset, 24) + 14 }}>
            <Animated.View
                style={{
                    transform: [{ scale: pulseAnim }],
                    borderRadius: 18,
                    ...Platform.select({
                        ios: shadow({ color: '#EF4444', offsetY: 8, opacity: 0.5, radius: 20 }),
                        android: { elevation: 16 },
                    }),
                }}>
                <TouchableOpacity activeOpacity={0.8} onPress={onPress} disabled={claiming} className={ACTIVITY_DETAIL.claimBtn}>
                    <LinearGradient
                        colors={claiming ? ['#555', '#444'] : ['#F59E0B', '#F97316', '#EF4444']}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        className={ACTIVITY_DETAIL.claimGradient}>
                        {claiming ? (
                            <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
                        ) : (
                            <MaterialCommunityIcons name="gift-outline" size={18} color="#FFFFFF" />
                        )}
                        <Text style={{ fontSize: 15, fontWeight: '800', letterSpacing: 1, marginLeft: 6, color: '#FFFFFF' }}>{label}</Text>
                        {!claiming && (
                            <Animated.View className={ACTIVITY_DETAIL.shimmer} style={{ transform: [{ translateX: shimmerTranslateX }, { skewX: '-20deg' }] }}>
                                <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.25)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} className={ACTIVITY_DETAIL.flex1} />
                            </Animated.View>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
}
