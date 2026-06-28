/**
 * 抢礼包结果弹窗内容（居中卡片内部）。
 * - 正常结果：渐变头图 + emoji / 图片 → 标题 → 金色分隔条 → 文案 → 按钮
 * - 绑定引导：跟随礼包皮肤主题，视频自动播放 + 图片 + 去绑定按钮
 */
import { ResizeMode, Video } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';

import { useTutorialMediaConfig } from '@/features/tutorial/use_tutorial_media_config';
import TutorialImageViewer from '@/features/tutorial/view_tutorial_image_viewer';
import { openGame } from '@/shared/consts/navigation';
import { hapticLight } from '@/shared/utility/xhaptic';
import { parseMediaKind } from '@/shared/utility/xmedia/parse_media_kind';

import type { TutorialMediaConfig } from '@/features/tutorial/use_tutorial_media_config';
import type { ThemeColors } from '@/shared/styles/colors';
import type { RedPacketBindTutorialPage, RedPacketGrabResultPopupProps, RedPacketRoomI18n, RedPacketSkin, SkinColors } from './types';

export default memo(function GrabResultPopup(props: RedPacketGrabResultPopupProps) {
    const { popup, sc, skin, colors, isDark, room, images, dismissPopup, channelNs, channelId } = props;

    // 绑定引导媒体配置（视频/图片 URL）
    const media = useTutorialMediaConfig(channelNs, !!popup.bindTutorial, channelId);

    const handleGoBind = useCallback(() => {
        hapticLight();
        dismissPopup();
        if (channelNs) openGame(channelNs, { bind: '1' });
    }, [dismissPopup, channelNs]);

    // ═══════════════ 绑定引导弹窗（跟随皮肤主题） ═══════════════
    if (popup.bindTutorial) {
        return (
            <BindTutorialContent
                sc={sc}
                skin={skin}
                room={room}
                colors={colors}
                media={media}
                pages={popup.bindTutorial}
                title={popup.title}
                hideVideo={popup.hideVideo}
                onGoBind={handleGoBind}
                onDismiss={dismissPopup}
            />
        );
    }

    // ═══════════════ 正常抢包结果弹窗 ═══════════════
    const titleColor = sc.popupAccent;

    return (
        <>
            {/* 头图区 */}
            {images && images.length > 0 ? (
                <View>
                    <Image source={{ uri: images[0] }} className="w-full h-[140]" resizeMode="cover" />
                    <LinearGradient
                        colors={['transparent', colors.card]}
                        className="absolute bottom-0 left-0 right-0 h-[50]"
                    />
                </View>
            ) : (
                <LinearGradient
                    colors={sc.popupGradient}
                    className="h-[80] items-center justify-end pb-2"
                >
                    <Text className="text-[40px]">{skin.popupEmoji}</Text>
                </LinearGradient>
            )}

            {/* 正文区 */}
            <View className="px-7 pb-7" style={{ marginTop: images?.length ? -8 : 16 }}>
                <Text className="text-xl font-extrabold mb-2 text-center" style={{ color: titleColor }}>
                    {popup.title}
                </Text>
                <View className="w-10 h-[3] rounded-sm mb-3 self-center" style={{ backgroundColor: sc.popupAccent }} />
                <Text className="text-[15px] text-center mb-3 leading-6" style={{ color: colors.textSecondary }}>
                    {popup.msg}
                </Text>

                {popup.action ? (
                    <>
                        <TouchableOpacity activeOpacity={0.6} onPress={popup.action} className="mb-4 self-center">
                            <Text className="text-base font-semibold" style={{ color: colors.primary }}>
                                👉 {popup.actionLabel}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            activeOpacity={0.6}
                            onPress={() => { hapticLight(); dismissPopup(); }}
                            className="self-center"
                        >
                            <Text className="text-[13px]" style={{ color: colors.textSecondary }}>
                                {room.popupDismiss}
                            </Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <TouchableOpacity
                        className="w-full rounded-2xl overflow-hidden"
                        activeOpacity={0.8}
                        onPress={() => { hapticLight(); dismissPopup(); }}
                    >
                        <LinearGradient
                            colors={popup.isError ? ['#94A3B8', '#64748B'] : sc.popupBtn}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                            className="py-3.5 items-center rounded-2xl"
                            style={BTN_STYLE}
                        >
                            <Text className="text-base font-extrabold text-white" style={{ letterSpacing: 0.8 }}>
                                {popup.isError ? room.popupDismiss : room.popupConfirm}
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>
                )}
            </View>
        </>
    );
});

// ═══════════════ 绑定引导内容（皮肤主题色） ═══════════════

interface BindTutorialContentProps {
    sc: SkinColors;
    skin: RedPacketSkin;
    room: RedPacketRoomI18n;
    colors: ThemeColors;
    media: TutorialMediaConfig;
    pages: RedPacketBindTutorialPage[];
    title: string;
    /** 后台 show_guide=false 时隐藏教程媒体（视频或图片均隐藏，字段名沿用历史 hideVideo） */
    hideVideo?: boolean;
    onGoBind: () => void;
    onDismiss: () => void;
}

const BindTutorialContent = memo(function BindTutorialContent({
    sc, skin, room, colors, media, pages, title, hideVideo, onGoBind, onDismiss,
}: BindTutorialContentProps) {
    const videoRef = useRef<Video>(null);
    const { width: winW, height: winH } = useWindowDimensions();

    const mediaUrl = media.video;
    const kind = parseMediaKind(mediaUrl);
    const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
    const [viewerVisible, setViewerVisible] = useState(false);

    // 切换 URL / kind 时清除上一段的真实尺寸；图片走 Image.getSize 异步拿尺寸
    useEffect(() => {
        setNatural(null);
        if (hideVideo || kind !== 'image' || !mediaUrl) return;
        let cancelled = false;
        Image.getSize(
            mediaUrl,
            (w, h) => { if (!cancelled && w > 0 && h > 0) setNatural({ w, h }); },
            () => { /* 加载失败保持占位尺寸，不阻塞按钮交互 */ },
        );
        return () => { cancelled = true; };
    }, [kind, mediaUrl, hideVideo]);

    useEffect(() => {
        return () => { videoRef.current?.unloadAsync().catch(() => { }); };
    }, []);

    // 弹窗内容可用框：外壳 w-[85%] max-w-[380]，内部 px-4 → 左右各 16
    const maxW = Math.min(winW * 0.85, 380) - 32;
    const maxH = winH * 0.5;
    // 拿到真实宽高就按比例 contain（不放大）；否则用 9:16 占位铺满 maxW × maxH 内最大方框（与原视觉一致）
    const baseW = natural?.w ?? 9;
    const baseH = natural?.h ?? 16;
    const fitScale = Math.min(maxW / baseW, maxH / baseH);
    const scale = natural ? Math.min(fitScale, 1) : fitScale;
    const boxW = baseW * scale;
    const boxH = baseH * scale;

    return (
        <>
            {/* 渐变头部（跟随皮肤） */}
            <LinearGradient
                colors={sc.popupGradient}
                className="h-[50] items-center justify-end pb-1 rounded-t-3xl"
            >
                <Text className="text-[28px]">{skin.popupEmoji}</Text>
            </LinearGradient>

            <View className="px-4 pb-4 pt-2">
                {/* 标题 */}
                <Text className="text-base font-extrabold mb-2 text-center" style={{ color: sc.popupAccent }}>
                    {title}
                </Text>

                {/* 媒体区：按 URL 后缀分流 Video / Image，等比缩放在 maxW × maxH 内；图片可点击放大全屏滚动查看 */}
                {!hideVideo && !!mediaUrl && (
                    <View
                        className="rounded-xl overflow-hidden mb-2 self-center"
                        style={{ width: boxW, height: boxH, backgroundColor: '#000' }}
                    >
                        {kind === 'image' ? (
                            <Pressable
                                onPress={() => setViewerVisible(true)}
                                accessibilityRole="imagebutton"
                                accessibilityLabel={room.popupBindTutorialLabel}
                                style={{ width: '100%', height: '100%' }}
                            >
                                <Image
                                    source={{ uri: mediaUrl }}
                                    style={{ width: '100%', height: '100%' }}
                                    resizeMode="contain"
                                />
                            </Pressable>
                        ) : (
                            <Video
                                ref={videoRef}
                                source={{ uri: mediaUrl }}
                                style={{ width: '100%', height: '100%' }}
                                resizeMode={ResizeMode.CONTAIN}
                                shouldPlay
                                isLooping
                                isMuted
                                useNativeControls
                                onReadyForDisplay={(event) => {
                                    const ns = event?.naturalSize;
                                    if (ns?.width && ns?.height) setNatural({ w: ns.width, h: ns.height });
                                }}
                            />
                        )}
                    </View>
                )}

                {/* 全屏图片查看器：仅图片类型才挂载，避免视频分支多余 Modal 嵌套 */}
                {kind === 'image' && !!mediaUrl && (
                    <TutorialImageViewer
                        visible={viewerVisible}
                        uri={mediaUrl}
                        naturalW={natural?.w ?? null}
                        naturalH={natural?.h ?? null}
                        closeA11yLabel={room.popupDismiss}
                        onClose={() => setViewerVisible(false)}
                    />
                )}

                <Text className="text-[13px] text-center leading-5 mb-3" style={{ color: colors.textSecondary }}>
                    {pages[0]?.body ?? room.popupBindTutorialPage1}
                </Text>

                {/* 按钮区 */}
                <TouchableOpacity
                    className="w-full rounded-2xl overflow-hidden"
                    activeOpacity={0.8}
                    onPress={onGoBind}
                >
                    <LinearGradient
                        colors={sc.popupBtn}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        className="py-3 items-center rounded-2xl"
                        style={BTN_STYLE}
                    >
                        <Text className="text-base font-extrabold text-white" style={{ letterSpacing: 0.8 }}>
                            👉 {room.popupBindAction}
                        </Text>
                    </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity
                    className="self-center mt-2 py-1"
                    activeOpacity={0.6}
                    onPress={() => { hapticLight(); onDismiss(); }}
                >
                    <Text className="text-[13px]" style={{ color: colors.textSecondary }}>
                        {room.popupDismiss}
                    </Text>
                </TouchableOpacity>
            </View>
        </>
    );
});

const BTN_STYLE = { height: 54, alignItems: 'center', justifyContent: 'center' } as const;
