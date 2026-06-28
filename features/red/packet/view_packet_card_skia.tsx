/**
 * Skia Canvas 版礼包卡片 View（Native 端使用）。
 * 混合渲染：Canvas 画图形（渐变/图标/线条/图片），RN Text 叠加文字（100% 兼容中文）。
 */
import {
    Canvas, Circle, Group, Line, LinearGradient,
    Path, RoundedRect, vec,
} from '@shopify/react-native-skia';
import React, { lazy, memo, Suspense } from 'react';
import { Image, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import AppleButton from '@/shared/ui/apple/button/apple_button';
import { shadow } from '@/shared/utility/xstyle/shadow';
import AppleShimmerButton from '@/shared/ui/apple/button/apple_shimmer_button';
import { SCREEN_WIDTH } from '@/shared/consts/platform';
import { fmtHM, shiftTimeStr } from '@/shared/utility/xtime/format';
import { RED_PACKET_CARD_NICKNAME_MAX_LEN, RED_PACKET_CARD_NICKNAME_TRUNCATE_KEEP, RED_PACKET_CARD_RANK_PREVIEW_COUNT } from './consts';

import type { RankItem, RedPacketCardViewProps } from './types';


// ── 懒加载弹窗 ──

const GrabResultPopup = lazy(() => import('./view_grab_popup'));
const RedPacketRain = lazy(() => import('./view_rain'));
const RankModalLazy = lazy(() => import('./view_rank').then((m) => ({ default: m.RankModal })));

// ── 布局常量 ──

const CW = SCREEN_WIDTH * 0.8;
const P = 12;
const IH = 160;
const AV = 36;
const HDR_H = 48;
const TITLE_H = 22;
const STATUS_H = 20;
const RK_H = 22;
const RK_PAD = 6;
const VA_H = 26;
const TS_H = 16;
const BOT_PAD = 8;
const BTN_H = 42;
const BTN_R = 24;
const BTN_GAP = 6;
const MEDAL_C = ['#FFD700', '#C0C0C0', '#CD7F32'];

// ── 高度计算 ──

function calcCanvasH(hasImage: boolean, rankLen: number, hasReactions: boolean): number {
    let h = 0;
    if (hasImage) h += IH;
    h += HDR_H + TITLE_H + STATUS_H + 4;
    const n = Math.min(rankLen, RED_PACKET_CARD_RANK_PREVIEW_COUNT);
    if (n > 0) { h += RK_PAD + n * RK_H; if (rankLen > 5) h += VA_H; }
    h += TS_H + BOT_PAD;
    if (hasReactions) h += 22;
    return h;
}

// ── Skia 图标（纯图形，不含文字） ──

function RedEnvelopeIcon({ x, y }: { x: number; y: number }) {
    return (
        <Group transform={[{ translateX: x }, { translateY: y }, { scale: 0.85 }]}>
            <RoundedRect x={0} y={0} width={16} height={20} r={2} color="#E53935" />
            <RoundedRect x={0} y={7} width={16} height={6} r={0} color="#C62828" />
            <Circle cx={8} cy={10} r={3.5} color="#FFD700" />
            <Circle cx={8} cy={10} r={2} color="#FFC107" />
        </Group>
    );
}

function MedalIcon({ x, y, color }: { x: number; y: number; color: string }) {
    return (
        <Group>
            <Path path={`M${x + 4} ${y} L${x + 1} ${y + 6} L${x + 7} ${y + 6} Z`} color={color} opacity={0.5} />
            <Path path={`M${x + 10} ${y} L${x + 7} ${y + 6} L${x + 13} ${y + 6} Z`} color={color} opacity={0.5} />
            <Circle cx={x + 7} cy={y + 10} r={7} color={color} />
            <Circle cx={x + 7} cy={y + 10} r={5.5} color={color} opacity={0.7} />
        </Group>
    );
}

function FlameIcon({ x, y }: { x: number; y: number }) {
    return (
        <Group transform={[{ translateX: x }, { translateY: y }, { scale: 0.9 }]}>
            <Path path="M9 0C9 0 16 6 16 12C16 16 13 19 9 19C5 19 2 16 2 12C2 6 9 0 9 0Z" color="#FF6F00" />
            <Path path="M9 5C9 5 13 9 13 13C13 16 11 18 9 18C7 18 5 16 5 13C5 9 9 5 9 5Z" color="#FFCA28" />
            <Path path="M9 10C9 10 11 12 11 14C11 15.5 10 17 9 17C8 17 7 15.5 7 14C7 12 9 10 9 10Z" color="#FFF9C4" />
        </Group>
    );
}

function FireworkIcon({ x, y }: { x: number; y: number }) {
    return (
        <Group transform={[{ translateX: x }, { translateY: y }]}>
            <Circle cx={9} cy={9} r={1.5} color="#FFF" />
            <Line p1={vec(9, 9)} p2={vec(2, 1)} color="#FF6B6B" strokeWidth={1.5} />
            <Line p1={vec(9, 9)} p2={vec(16, 1)} color="#FFD700" strokeWidth={1.5} />
            <Line p1={vec(9, 9)} p2={vec(0, 9)} color="#FFEB3B" strokeWidth={1.2} />
            <Line p1={vec(9, 9)} p2={vec(18, 9)} color="#FF9800" strokeWidth={1.2} />
            <Line p1={vec(9, 9)} p2={vec(3, 17)} color="#7C4DFF" strokeWidth={1.2} />
            <Line p1={vec(9, 9)} p2={vec(15, 17)} color="#E040FB" strokeWidth={1.2} />
            <Circle cx={2} cy={1} r={1.5} color="#FF6B6B" />
            <Circle cx={16} cy={1} r={1.5} color="#FFD700" />
        </Group>
    );
}

function TierIcon({ tier, cx, cy }: { tier: number; cx: number; cy: number }) {
    const ox = cx - 18, oy = cy - 18;
    switch (tier) {
        case 2: return <Group transform={[{ translateX: ox }, { translateY: oy }]}><Path path="M18,3 L30,13 L25,33 L11,33 L6,13 Z" color="#43A047" /><Path path="M18,3 L30,13 L18,10 L6,13 Z" color="#A5D6A7" opacity={0.5} /></Group>;
        case 3: return <Group transform={[{ translateX: ox }, { translateY: oy }]}><Path path="M18,2 L30,10 L30,26 L18,34 L6,26 L6,10 Z" color="#1976D2" /><Circle cx={18} cy={18} r={3} color="#BBDEFB" opacity={0.5} /></Group>;
        case 4: return <Group transform={[{ translateX: ox }, { translateY: oy }]}><Path path="M18,3 L21.5,13.5 L33,13.5 L24,20.5 L27,31.5 L18,25 L9,31.5 L12,20.5 L3,13.5 L14.5,13.5 Z" color="#FFC107" /><Circle cx={18} cy={18} r={3.5} color="#FFF8E1" opacity={0.5} /></Group>;
        case 5: return <Group transform={[{ translateX: ox }, { translateY: oy }]}><Path path="M18,2 C18,2 28,12 28,22 C28,28 24,34 18,34 C12,34 8,28 8,22 C8,12 18,2 18,2 Z" color="#FF8F00" /><Path path="M18,14 C18,14 23,19 23,24 C23,27.5 21,30 18,30 C15,30 13,27.5 13,24 C13,19 18,14 18,14 Z" color="#FFD54F" /></Group>;
        case 6: return <Group transform={[{ translateX: ox }, { translateY: oy }]}><Circle cx={18} cy={18} r={15} color="#26A69A" style="stroke" strokeWidth={2.5} opacity={0.7} /><Circle cx={18} cy={18} r={6} color="#26A69A" /><Circle cx={18} cy={18} r={3} color="#E0F2F1" opacity={0.6} /></Group>;
        case 7: return <Group transform={[{ translateX: ox }, { translateY: oy }]}><Circle cx={18} cy={17} r={13} color="#8E24AA" /><Circle cx={14} cy={13} r={2.5} color="#CE93D8" opacity={0.6} /></Group>;
        case 8: return <Group transform={[{ translateX: ox }, { translateY: oy }]}><Path path="M4,28 L4,13 L11,19 L18,6 L25,19 L32,13 L32,28 Z" color="#DAA520" /><RoundedRect x={4} y={28} width={28} height={4} r={1.5} color="#DAA520" /><Circle cx={18} cy={22} r={2.5} color="#FFF8E1" opacity={0.85} /></Group>;
        default: return null;
    }
}

function truncNick(s: string) {
    return s.length > RED_PACKET_CARD_NICKNAME_MAX_LEN ? s.slice(0, RED_PACKET_CARD_NICKNAME_TRUNCATE_KEEP) + '...' : s;
}

const POPUP_SHADOW = Platform.select({
    ios: shadow({ color: '#000', offsetY: 12, opacity: 0.35, radius: 30 }),
    android: { elevation: 4 },
    default: shadow({ color: '#000', offsetY: 12, opacity: 0.35, radius: 30 }),
}) as Record<string, unknown>;

// ── 主组件 ──

export default memo(function RedPacketCardViewSkia(props: RedPacketCardViewProps) {
    const { chrome, packet, overlay, picker, events } = props;
    const { sc, skin } = chrome;

    const hasImage = !!(packet.images && packet.images.length > 0);
    const hasReactions = !!(packet.reactions && packet.reactions.length > 0);
    const canvasH = calcCanvasH(hasImage, packet.rank.length, hasReactions);

    const hasTierIcon = skin.tier >= 2;
    const textLeft = hasTierIcon ? P + AV + 8 : P;
    const tc = skin.tier === 8 ? '#FFD700' : sc.text;
    const subC = skin.tier === 8 ? 'rgba(255,215,0,0.55)' : sc.sub;

    const previewN = Math.min(packet.rank.length, RED_PACKET_CARD_RANK_PREVIEW_COUNT);
    const rankRows = packet.rank.slice(0, previewN);
    const amtColor = packet.isLive ? sc.amountLive : sc.amountEnded;

    // Y 坐标（与 Canvas 内图形对齐）
    let cy = 0;
    const imgY = cy; if (hasImage) cy += IH;
    const hdrY = cy; cy += HDR_H;
    const titleY = cy; cy += TITLE_H;
    const stY = cy; cy += STATUS_H + 4;
    const rkY = cy;
    if (previewN > 0) cy += RK_PAD + previewN * RK_H;
    const vaY = cy;
    if (packet.rank.length > 5) cy += VA_H;
    const tsY = cy; cy += TS_H + BOT_PAD;
    const rxY = cy;

    const bodyH = canvasH - (hasReactions ? 22 : 0);
    const gradColors = skin.useGradient ? sc.gradientColors : [sc.cardBg, sc.cardBg];

    return (
        <View className="w-full my-1" style={skin.outerPaddingTop ? { paddingTop: skin.outerPaddingTop } : undefined}>
            {/* 弹窗 */}
            {overlay.popup.visible && (
                <Modal visible transparent animationType="fade" onRequestClose={events.dismissPopup}>
                    <Suspense fallback={null}><RedPacketRain visible={overlay.showRain && !overlay.popup.isError} /></Suspense>
                    <View className="flex-1 justify-center items-center bg-black/50">
                        <Pressable className="absolute inset-0" onPress={events.dismissPopup} accessibilityRole="button" accessibilityLabel={chrome.room.popupDismiss} />
                        <View className="w-[85%] max-w-[380] mx-4 rounded-3xl overflow-hidden z-10" style={[POPUP_SHADOW, { backgroundColor: chrome.colors.card }]}>
                            <Suspense fallback={null}>
                                <GrabResultPopup popup={overlay.popup} sc={sc} skin={skin} colors={chrome.colors} isDark={chrome.isDark} room={chrome.room} images={packet.images} dismissPopup={events.dismissPopup} channelNs={packet.channelNs} channelId={packet.channelId} />
                            </Suspense>
                        </View>
                    </View>
                </Modal>
            )}
            {overlay.rankModalVisible && packet.rank.length >= RED_PACKET_CARD_RANK_PREVIEW_COUNT && (
                <Suspense fallback={null}>
                    <RankModalLazy key={overlay.rankModalKey} visible={overlay.rankModalVisible} onClose={events.onCloseRankModal} rank={packet.rank} isLive={packet.isLive} skin={skin} sc={sc} colors={chrome.colors} room={chrome.room} />
                </Suspense>
            )}

            {/* 卡片体：Canvas(图形) + Text(文字) 叠加 */}
            <Pressable
                onLongPress={events.onLongPress}
                delayLongPress={300}
                onPress={picker.emojiPickerVisible ? events.onDismissPicker : undefined}
                className={chrome.alignClass}
                style={{ width: CW, height: canvasH }}
            >
                {/* 底层：Skia Canvas 画图形 */}
                <Canvas style={[StyleSheet.absoluteFill, { width: CW, height: canvasH }]}>
                    {/* 渐变背景 */}
                    <RoundedRect x={0} y={0} width={CW} height={bodyH} r={skin.cardRadius}>
                        <LinearGradient start={vec(0, 0)} end={vec(CW, bodyH)} colors={gradColors} />
                    </RoundedRect>

                    {/* 配图空间由 RN Image 在文字层渲染 */}

                    {/* 皮肤图标 */}
                    {hasTierIcon && <TierIcon tier={skin.tier} cx={P + AV / 2} cy={hdrY + HDR_H / 2} />}

                    {/* 等级徽章背景 */}
                    {skin.tier >= 2 && (
                        <Group>
                            {packet.isLive && <Circle cx={CW - P - 58} cy={hdrY + 14} r={4} color={sc.liveIndicator} />}
                            <RoundedRect x={CW - P - 50} y={hdrY + 6} width={50} height={18} r={4} color={sc.tierBadgeBg} />
                        </Group>
                    )}

                    {/* 状态图标 */}
                    {packet.isLive ? <FlameIcon x={P} y={stY + 2} /> : <FireworkIcon x={P} y={stY + 2} />}

                    {/* 排行榜分割线 + 图标 */}
                    {previewN > 0 && (
                        <Group>
                            <Line p1={vec(P, rkY)} p2={vec(CW - P, rkY)} color="rgba(255,255,255,0.1)" strokeWidth={0.5} />
                            {rankRows.map((item: RankItem, ri: number) => {
                                const ry = rkY + RK_PAD + ri * RK_H;
                                return ri < 3
                                    ? <MedalIcon key={`${item.uid}-${ri}`} x={P} y={ry + 1} color={MEDAL_C[ri]} />
                                    : <RedEnvelopeIcon key={`${item.uid}-${ri}`} x={P} y={ry + 1} />;
                            })}
                        </Group>
                    )}

                    {/* 反应芯片背景 */}
                    {hasReactions && packet.reactions!.map((r, ri) => (
                        <RoundedRect key={r.emoji} x={P + ri * 52} y={rxY} width={48} height={20} r={10} color={sc.reactionChip} />
                    ))}
                </Canvas>

                {/* 上层：RN Image + Text 叠加（box-none 让非交互区域穿透到 Pressable） */}
                <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                    {/* 配图 */}
                    {hasImage && (
                        <Image
                            source={{ uri: packet.images![0] }}
                            style={{ position: 'absolute', left: 0, top: imgY, width: CW, height: IH, borderTopLeftRadius: skin.cardRadius, borderTopRightRadius: skin.cardRadius }}
                            resizeMode="cover"
                            fadeDuration={0}
                        />
                    )}

                    {/* 标题 */}
                    <Text style={[s.abs, { left: textLeft, top: hdrY + 8, fontSize: 16, fontWeight: 'bold', color: tc }]}>
                        {packet.isLive ? chrome.resolveField(packet.data.title) : chrome.room.ended}
                    </Text>
                    <Text style={[s.abs, { left: textLeft, top: hdrY + 28, fontSize: 11, color: subC }]}>
                        [{chrome.room.grabBtn?.replace(/[^\u4e00-\u9fa5a-zA-Z]/g, '') || 'Red Packet'}]
                    </Text>

                    {/* 等级标签文字 */}
                    {skin.tier >= 2 && (
                        <Text style={[s.abs, { right: P + 4, top: hdrY + 8, fontSize: 11, color: sc.tierBadgeText }]}>
                            {chrome.tierLabel}
                        </Text>
                    )}
                    {skin.showRedId && (
                        <Text style={[s.abs, { right: P, top: hdrY + 28, fontSize: 11, color: sc.redId }]}>
                            #{packet.data.red_id}
                        </Text>
                    )}

                    {/* 剩余 */}
                    <Text style={[s.abs, { left: P + 20, top: stY + 2, fontSize: 13, fontWeight: 'bold', color: packet.isLive ? sc.remainLive : sc.remainEnded }]}>
                        {chrome.room.remainLabel} {packet.remaining}/{packet.data.total_count}
                    </Text>

                    {/* 排行榜文字 */}
                    {rankRows.map((item: RankItem, ri: number) => {
                        const ry = rkY + RK_PAD + ri * RK_H;
                        return (
                            <View key={`${item.uid}-${ri}`} style={[s.abs, { left: P + 22, top: ry + 0, flexDirection: 'row', alignItems: 'center', height: RK_H }]}>
                                {ri < 3 && <Text style={{ fontSize: 10, fontWeight: 'bold', color: '#FFF', position: 'absolute', left: -22, top: 3, width: 14, textAlign: 'center' }}>{ri + 1}</Text>}
                                <Text style={{ fontSize: 14, fontWeight: 'bold', color: amtColor, width: 65 }}>{item.amount.toLocaleString()}</Text>
                                <Text style={{ fontSize: 12, color: sc.rankTime, width: 90 }}>({shiftTimeStr(item.grabbedAt)})</Text>
                                <Text style={{ fontSize: 12, color: sc.rankName }}>{truncNick(item.nickname)}</Text>
                            </View>
                        );
                    })}

                    {/* 查看排行榜 */}
                    {packet.rank.length > 5 && (
                        <Pressable style={[s.abs, { left: 0, right: 0, top: vaY + 4, alignItems: 'center' }]} onPress={events.onOpenRankModal}>
                            <Text style={{ fontSize: 13, color: sc.sub }}>{chrome.room.viewRank} ({packet.rank.length})</Text>
                        </Pressable>
                    )}

                    {/* 时间戳 */}
                    <Text style={[s.abs, { right: P, top: tsY, fontSize: 11, color: sc.time }]}>
                        {fmtHM(packet.ts)}
                    </Text>

                    {/* 反应文字 */}
                    {hasReactions && packet.reactions!.map((r, ri) => (
                        <Text key={r.emoji} style={[s.abs, { left: P + ri * 52 + 6, top: rxY + 3, fontSize: 11, color: sc.reactionCount }]}>
                            {r.emoji} {r.count}
                        </Text>
                    ))}
                </View>
            </Pressable>

            {/* 按钮（Canvas 外，RN 组件） */}
            {packet.isLive && (
                <View className={`flex-row gap-1.5 mt-1 ${chrome.alignClass}`}>
                    <View className="flex-1">
                        <AppleShimmerButton label={packet.grabbing ? chrome.room.grabbing : chrome.room.grabBtn} onPress={events.onGrabOne} disabled={packet.grabbing} duration={13000} height={BTN_H} radius={BTN_R} />
                    </View>
                    <View className="flex-1">
                        <AppleButton label={packet.grabbing ? chrome.room.grabbing : chrome.room.grabBtnX10} variant="rainbow-outline" onPress={events.onGrabTen} disabled={packet.grabbing} borderWidth={2} height={BTN_H} radius={BTN_R} />
                    </View>
                </View>
            )}
        </View>
    );
});

const s = StyleSheet.create({
    abs: { position: 'absolute' },
});
