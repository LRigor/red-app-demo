import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import { ResizeMode, Video } from "expo-av"; // 跨端播放远程 MP4 教学视频

import {
  REDPACKET_BIND_TUTORIAL_CONTENT_DOT_PRIMARY_MIX_TOWARD_BORDER,
  REDPACKET_BIND_TUTORIAL_MEDIA_DOT_PRIMARY_ALPHA,
  REDPACKET_BIND_TUTORIAL_PRIMARY_SOFT_ALPHA,
} from "@/features/tutorial/consts";
import { useLanguage } from "@/shared/hooks/use_language";
import { useTutorialMediaConfig } from "@/features/tutorial/use_tutorial_media_config"; // 远端拉取教学媒体（视频/图片/外链）
import type { ThemeColors } from "@/shared/styles/colors";
import type { RedPacketBindTutorialPage } from "@/shared/types/red_packet";
import { hexWithAlpha } from "@/shared/utility/xcolor/hex_with_alpha";
import { mixHex } from "@/shared/utility/xcolor/mix_hex";
import { hapticLight } from "@/shared/utility/xhaptic";

/** 中部可滚动区域最大高度，随窗口高度变化（横竖屏） */
function bindTutorialScrollMaxHeight(windowHeight: number): number {
  return Math.min(windowHeight * 0.5, 400);
}

/** 步骤圆点：当前步实心主色长条；其余为同主色、较低不透明度，避免与 border 灰混淆 */
function StepDots({
  step,
  total,
  primary,
}: {
  step: number;
  total: number;
  primary: string;
}) {
  const label = `${step + 1} / ${total}`;
  const inactiveFill = hexWithAlpha(
    primary,
    REDPACKET_BIND_TUTORIAL_PRIMARY_SOFT_ALPHA,
  );
  return (
    <View
      className="flex-row justify-center items-center gap-2.5 mb-3"
      accessible
      accessibilityLabel={label}
    >
      {Array.from({ length: total }, (_, i) => {
        const active = i === step;
        return (
          <View
            key={i}
            className="h-2.5 rounded-full"
            style={{
              width: active ? 26 : 9,
              backgroundColor: active ? primary : inactiveFill,
            }}
          />
        );
      })}
    </View>
  );
}

export type BindTutorialPopupContentProps = {
  visible: boolean;
  title: string;
  colors: ThemeColors;
  actionLabel: string;
  onAction: () => void;
  onDismiss: () => void;
  /**
   * 第一页「访问平台」回调；参数为合并 `game_url` 与 `guide.link` 后的最终 URL（缺失则为 null）。
   * 调用方负责真正打开外链 / 退化路由（如 openGame / openGamePlatforms）。
   */
  onVisitPlatform: (link: string | null) => void;
  /**
   * 取教学媒体所用的游戏平台 ns；不传则使用默认平台 ns
   * （见 `consts/tutorial.ts` 的 `REDPACKET_BIND_TUTORIAL_DEFAULT_NS`）。
   * 真实抢包失败弹窗应传当前频道的 `ns`，与「去绑定」/「访问平台」一致。
   */
  ns?: number;
  /**
   * 同 ns 命中多条频道时强制使用的 `channel.id`；缺省 / 不命中则用列表第一条。
   * 真实抢包失败弹窗一般传当前消息所属 `channelId`；测试页可由用户点选切换。
   */
  channelId?: number;
};

/** 抢包失败（未绑定）时的两页引导：第一页视频、第二页图片；中部可滚动、底部固定操作 */
export function BindTutorialPopupContent({
  visible,
  title,
  colors,
  actionLabel,
  onAction,
  onDismiss,
  onVisitPlatform,
  ns,
  channelId,
}: BindTutorialPopupContentProps) {
  const { t } = useLanguage();
  const room = t.redPacket.room;
  const { height: windowHeight } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const videoRef = useRef<Video | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  const scrollMaxH = useMemo(
    () => bindTutorialScrollMaxHeight(windowHeight),
    [windowHeight],
  );

  // 弹窗可见时再请求 API；隐藏时不浪费网络。channelId 用于命中多条时指定使用哪一条
  const media = useTutorialMediaConfig(ns, visible, channelId);

  /** 用 API 拉到的视频/图片 + i18n 文案合成两页（缺失字段会自动回退到兜底常量） */
  const pages = useMemo<RedPacketBindTutorialPage[]>(
    () => [
      {
        kind: "video",
        mediaUrl: media.video,
        body: room.popupBindTutorialPage1,
      },
      { kind: "image", mediaUrl: media.pic, body: room.popupBindTutorialPage2 },
    ],
    [
      media.video,
      media.pic,
      room.popupBindTutorialPage1,
      room.popupBindTutorialPage2,
    ],
  );

  useEffect(() => {
    if (visible) setStep(0);
  }, [visible]);

  useEffect(() => {
    if (!visible) void videoRef.current?.pauseAsync();
  }, [visible]);

  useEffect(() => {
    void scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  const page = pages[step];
  const isLast = step >= pages.length - 1;

  const handleDismiss = useCallback(() => {
    hapticLight();
    onDismiss();
  }, [onDismiss]);

  const handleNext = useCallback(() => {
    hapticLight();
    setStep((s) => s + 1);
  }, []);

  const handlePrev = useCallback(() => {
    hapticLight();
    setStep((s) => Math.max(0, s - 1));
  }, []);

  /** 把合并后的访问 URL 透传给上层；上层决定 Linking.openURL 还是路由降级 */
  const handleVisitPlatform = useCallback(() => {
    hapticLight();
    onVisitPlatform(media.visitLink);
  }, [onVisitPlatform, media.visitLink]);

  /** 内容区：与步骤小点同源 primary，向 border 多混一些，比弹壳更灰 */
  const contentSurfaceBg = useMemo(
    () =>
      mixHex(
        colors.primary,
        colors.border,
        REDPACKET_BIND_TUTORIAL_CONTENT_DOT_PRIMARY_MIX_TOWARD_BORDER,
      ),
    [colors.primary, colors.border],
  );

  /** 媒体框：主色极淡叠层，略亮于内容灰底 */
  const mediaInnerBg = useMemo(
    () =>
      hexWithAlpha(
        colors.primary,
        REDPACKET_BIND_TUTORIAL_MEDIA_DOT_PRIMARY_ALPHA,
      ),
    [colors.primary],
  );

  if (!page) return null;

  // 「访问平台」按钮：API 还在拉 / 无可用 URL 时禁用，避免误进游戏页或空跳
  const visitDisabled = media.isLoading || !media.visitLink;

  return (
    <View>
      <Text className="text-lg font-extrabold mb-2 text-center px-1 leading-7 text-foreground">
        {title}
      </Text>
      <StepDots step={step} total={pages.length} primary={colors.primary} />

      <View
        className="rounded-2xl px-3 pt-3 pb-2 mb-1"
        style={{ backgroundColor: contentSurfaceBg }}
      >
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          bounces={false}
          style={{ maxHeight: scrollMaxH }}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 8 }}
        >
          <View
            className="rounded-xl overflow-hidden border border-border/60 mb-3"
            style={{ backgroundColor: mediaInnerBg }}
          >
            {page.kind === "video" ? (
              <Video
                ref={videoRef}
                source={{ uri: page.mediaUrl }}
                style={{ width: "100%", aspectRatio: 9 / 16 }}
                useNativeControls
                resizeMode={ResizeMode.CONTAIN}
                isLooping={false}
              />
            ) : (
              <Image
                source={{ uri: page.mediaUrl }}
                className="w-full"
                style={{ aspectRatio: 4 / 3 }}
                resizeMode="contain"
              />
            )}
          </View>
          <Text
            className="text-[15px] text-center leading-6 px-0.5"
            style={{ color: colors.textSecondary }}
          >
            {page.body}
          </Text>
          {step === 0 ? (
            <View className="mt-3 items-center gap-1">
              <TouchableOpacity
                className={`py-2 px-2 ${visitDisabled ? "opacity-45" : "active:opacity-70"}`}
                onPress={handleVisitPlatform}
                accessibilityRole="link"
                disabled={visitDisabled}
                accessibilityState={{ disabled: visitDisabled }}
              >
                <Text className="text-[15px] font-semibold text-primary">
                  {room.popupBindTutorialVisitPlatform}
                </Text>
              </TouchableOpacity>
              {media.isLoading ? (
                <Text className="text-[11px] text-center text-muted leading-4 px-2">
                  {room.popupBindTutorialVisitLoading}
                </Text>
              ) : null}
            </View>
          ) : null}
        </ScrollView>
      </View>

      <View className="mt-1 gap-0.5">
        {!isLast ? (
          <>
            <TouchableOpacity
              className="w-full rounded-2xl overflow-hidden bg-primary py-3.5 items-center"
              activeOpacity={0.85}
              onPress={handleNext}
            >
              <Text
                className="text-base font-extrabold text-white"
                style={{ letterSpacing: 0.8 }}
              >
                {room.popupBindTutorialNext}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="self-center py-2.5 px-4"
              activeOpacity={0.6}
              onPress={handleDismiss}
            >
              <Text
                className="text-[13px] leading-5"
                style={{ color: colors.textSecondary }}
              >
                {room.popupDismiss}
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity
              className="self-center py-2 px-4 mb-1"
              activeOpacity={0.6}
              onPress={handlePrev}
            >
              <Text
                className="text-[13px] leading-5"
                style={{ color: colors.textSecondary }}
              >
                {room.popupBindTutorialPrev}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="w-full rounded-2xl overflow-hidden bg-primary py-3.5 items-center mb-1"
              activeOpacity={0.85}
              onPress={() => {
                hapticLight();
                onAction();
              }}
            >
              <Text
                className="text-base font-extrabold text-white"
                style={{ letterSpacing: 0.8 }}
              >
                👉 {actionLabel}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="self-center py-2 px-4"
              activeOpacity={0.6}
              onPress={handleDismiss}
            >
              <Text
                className="text-[13px] leading-5"
                style={{ color: colors.textSecondary }}
              >
                {room.popupDismiss}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}
