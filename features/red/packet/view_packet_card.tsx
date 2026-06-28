/**
 * 礼包卡片纯渲染层：不读全局状态、不发请求，只把 Controller 给到的 props 渲染成 UI。
 *
 * 性能优化：
 * - Modal / RankModal / Rain 采用懒加载，用户交互前零开销
 * - getCardShadow 按 tier+isDark 缓存，避免每帧创建新对象
 */
import { LinearGradient } from 'expo-linear-gradient';
import React, { lazy, memo, Suspense, useMemo } from 'react';
import { Modal, Platform, Pressable, View } from 'react-native';

import AppleButton from '@/shared/ui/apple/button/apple_button';
import AppleShimmerButton from '@/shared/ui/apple/button/apple_shimmer_button';
import { shadow } from '@/shared/utility/xstyle/shadow';
import { RED_PACKET_CARD_RANK_PREVIEW_COUNT } from './consts';

import RedPacketCardContent from './view_packet_content';
import { SkinCardEffects } from './view_skin_effects';

import type { RedPacketCardViewProps } from './types';

// 懒加载弹窗相关组件：用户未交互时不会被 import/parse/mount
const GrabResultPopup = lazy(() => import('./view_grab_popup'));
const RedPacketRain = lazy(() => import('./view_rain'));
const RankModalLazy = lazy(() => import('./view_rank').then((m) => ({ default: m.RankModal })));

export default memo(function RedPacketCardView(props: RedPacketCardViewProps) {
    const { chrome, packet, overlay, picker, events } = props;

    const cardShadow = useMemo(
        () => getCardShadow(chrome.sc.shadowColor, chrome.skin.tier, chrome.isDark),
        [chrome.sc.shadowColor, chrome.skin.tier, chrome.isDark],
    );

    const content = (
        <RedPacketCardContent
            chrome={chrome}
            packet={packet}
            picker={picker}
            events={events}
        />
    );

    return (
        <View
            className="w-full my-1"
            style={chrome.skin.outerPaddingTop ? { paddingTop: chrome.skin.outerPaddingTop } : undefined}
        >
            {/* 抢包结果弹窗（居中卡片）— 仅在 popup.visible 时才挂载整棵子树 */}
            {overlay.popup.visible && (
                <Modal visible transparent animationType="fade" onRequestClose={events.dismissPopup}>
                    <Suspense fallback={null}>
                        <RedPacketRain visible={overlay.showRain && !overlay.popup.isError} />
                    </Suspense>
                    <View className="flex-1 justify-center items-center bg-black/50">
                        <Pressable
                            className="absolute inset-0"
                            onPress={events.dismissPopup}
                            accessibilityRole="button"
                            accessibilityLabel={chrome.room.popupDismiss}
                        />
                        <View
                            className="w-[85%] max-w-[380] mx-4 rounded-3xl overflow-hidden z-10"
                            style={[RED_PACKET_POPUP_CARD_SHADOW, { backgroundColor: chrome.colors.card }]}
                        >
                            <Suspense fallback={null}>
                                <GrabResultPopup
                                    popup={overlay.popup}
                                    sc={chrome.sc}
                                    skin={chrome.skin}
                                    colors={chrome.colors}
                                    isDark={chrome.isDark}
                                    room={chrome.room}
                                    images={packet.images}
                                    dismissPopup={events.dismissPopup}
                                    channelNs={packet.channelNs}
                                    channelId={packet.channelId}
                                />
                            </Suspense>
                        </View>
                    </View>
                </Modal>
            )}

            {/* 排行榜弹框 — 仅在 visible 时才挂载 */}
            {overlay.rankModalVisible && packet.rank.length >= RED_PACKET_CARD_RANK_PREVIEW_COUNT && (
                <Suspense fallback={null}>
                    <RankModalLazy
                        key={overlay.rankModalKey}
                        visible={overlay.rankModalVisible}
                        onClose={events.onCloseRankModal}
                        rank={packet.rank}
                        isLive={packet.isLive}
                        skin={chrome.skin}
                        sc={chrome.sc}
                        colors={chrome.colors}
                        room={chrome.room}
                        images={packet.images}
                    />
                </Suspense>
            )}

            {/* 卡片气泡 */}
            <Pressable
                onLongPress={events.onLongPress}
                delayLongPress={300}
                onPress={picker.emojiPickerVisible ? events.onDismissPicker : undefined}
                className={`${chrome.alignClass} overflow-hidden`}
                style={[
                    { borderRadius: chrome.skin.cardRadius, paddingBottom: chrome.skin.cardPb || undefined },
                    cardShadow,
                    !chrome.skin.useGradient && { backgroundColor: chrome.sc.cardBg },
                    !chrome.isDark && {
                        borderWidth: 0.5,
                        borderColor: 'rgba(0,0,0,0.06)',
                        ...shadow({ color: chrome.sc.shadowColor || '#000', offsetY: 3, opacity: 0.2, radius: 12 }),
                        elevation: 4,
                    },
                ]}
            >
                {chrome.skin.useGradient ? (
                    <LinearGradient
                        colors={chrome.sc.gradientColors as [string, string, ...string[]]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        {content}
                    </LinearGradient>
                ) : content}
                <SkinCardEffects tier={chrome.skin.tier} sc={chrome.sc} radius={chrome.skin.cardRadius} />
            </Pressable>

            {/* 抢礼包按钮 */}
            {packet.isLive && (
                <View className={`flex-row gap-1.5 mt-1 ${chrome.alignClass}`}>
                    <View className="flex-1">
                        <AppleShimmerButton
                            label={packet.grabbing ? chrome.room.grabbing : chrome.room.grabBtn}
                            onPress={events.onGrabOne}
                            disabled={packet.grabbing}
                            duration={13000}
                            height={42}
                            radius={24}
                        />
                    </View>
                    <View className="flex-1">
                        <AppleButton
                            label={packet.grabbing ? chrome.room.grabbing : chrome.room.grabBtnX10}
                            variant="rainbow-outline"
                            onPress={events.onGrabTen}
                            disabled={packet.grabbing}
                            borderWidth={2}
                            height={42}
                            radius={24}
                        />
                    </View>
                </View>
            )}
        </View>
    );
});

/**
 * 根据皮肤等级、颜色、暗亮模式生成卡片投影。
 * light 模式下加大阴影半径和透明度，让卡片有明显的浮起层次感；
 * dark 模式下收敛一些，避免在深色背景上过于突兀。
 */
function getCardShadow(skinShadowColor: string, tier: number, isDark: boolean): Record<string, unknown> {
    const color = skinShadowColor || '#000';
    if (isDark) {
        return Platform.select({
            ios: shadow({ color, offsetY: tier >= 5 ? 2 : 4, opacity: tier >= 5 ? 0.4 : tier >= 3 ? 0.25 : 0.18, radius: tier >= 5 ? 16 : tier >= 3 ? 12 : 10 }),
            android: { elevation: tier >= 5 ? 2 : 1 },
            default: shadow({ color, offsetY: tier >= 5 ? 2 : 4, opacity: tier >= 5 ? 0.4 : tier >= 3 ? 0.25 : 0.18, radius: tier >= 5 ? 16 : tier >= 3 ? 12 : 10 }),
        }) as Record<string, unknown>;
    }
    const c = color === '#000000' || color === '#000' ? '#000' : color;
    return Platform.select({
        ios: shadow({ color: c, offsetY: tier >= 5 ? 6 : 8, opacity: tier >= 5 ? 0.65 : tier >= 3 ? 0.5 : 0.4, radius: tier >= 5 ? 28 : tier >= 3 ? 22 : 18 }),
        android: { elevation: tier >= 5 ? 3 : 2 },
        default: shadow({ color: c, offsetY: tier >= 5 ? 6 : 8, opacity: tier >= 5 ? 0.65 : tier >= 3 ? 0.5 : 0.4, radius: tier >= 5 ? 28 : tier >= 3 ? 22 : 18 }),
    }) as Record<string, unknown>;
}

/** 抢包结果弹窗卡片投影 */
const RED_PACKET_POPUP_CARD_SHADOW = Platform.select({
    ios: shadow({ color: '#000', offsetY: 12, opacity: 0.35, radius: 30 }),
    android: { elevation: 4 },
    default: shadow({ color: '#000', offsetY: 12, opacity: 0.35, radius: 30 }),
}) as Record<string, unknown>;
