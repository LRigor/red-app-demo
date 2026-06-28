import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { PressableFeedback } from 'heroui-native';
import React, { memo, useMemo, useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { openRedLogs, pushRoute } from '@/shared/consts/navigation';
import type { Translations } from '@/shared/consts/i18n';
import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';
import { isNotifyEnabled, setNotifyEnabled } from '@/service/local_notification';
import { BLUR_CONFIG } from '@/shared/styles/app';
import { hapticLight } from '@/shared/utility/xhaptic';

import { RedPacketQuotaBadge, GameIdBadge } from '@/features/red/packet';

type ToolbarEntry = {
    key: string;
    icon: string;
    label: (t: Translations) => string;
    route?: string;
    onPress?: () => void;
};

interface ChannelBottomBarProps {
    /** 当前频道关联的游戏平台 ns（channel.ns） */
    channelNs?: number;
    onLayout?: (height: number) => void;
}

export default memo(function ChannelBottomBar({ channelNs, onLayout }: ChannelBottomBarProps) {
    const insets = useSafeAreaInsets();
    const { t } = useLanguage();
    const { colors, isDark } = useTheme();
    const router = useRouter();

    const gameRoute = channelNs ? `/game/${channelNs}` : undefined;
    const handleHistoryPress = useMemo(() => (
        channelNs ? () => openRedLogs(channelNs) : undefined
    ), [channelNs]);
    const toolbarItems = useMemo<ToolbarEntry[]>(() => [
        { key: 'activity', icon: 'calendar', label: (tt) => tt.redPacket.room.toolActivity, route: gameRoute },
        { key: 'history', icon: 'history', label: (tt) => tt.redPacket.room.toolHistory, onPress: handleHistoryPress },
        { key: 'vip', icon: 'diamond-stone', label: (tt) => tt.redPacket.room.toolVip, route: gameRoute },
        { key: 'help', icon: 'help-circle-outline', label: (tt) => tt.redPacket.room.toolHelp },
    ], [gameRoute, handleHistoryPress]);

    const [toolbarExpanded, setToolbarExpanded] = useState(false);
    const [muted, setMuted] = useState(!isNotifyEnabled());

    const toggleToolbar = () => {
        hapticLight();
        setToolbarExpanded((prev) => !prev);
    };

    const toggleMute = () => {
        hapticLight();
        setMuted((prev) => !prev);
        setNotifyEnabled(muted);
    };

    const barStyle = useMemo(() => ({
        position: 'absolute' as const, zIndex: 10, left: 0, right: 0, bottom: 0,
        borderTopWidth: 0.5, borderTopColor: colors.border,
        backgroundColor: BLUR_CONFIG.background(isDark),
    }), [colors.border, isDark]);

    const handleLayout = useMemo(() => (e: any) => {
        const h = e?.nativeEvent?.layout?.height;
        if (h != null) onLayout?.(h);
    }, [onLayout]);

    const content = (
        <View style={{ paddingBottom: insets.bottom }}>
            <View className="flex-row items-center py-1.5 px-3 gap-2.5">
                <PressableFeedback
                    onPress={toggleToolbar}
                    className="flex-row items-center justify-center gap-1.5 px-4 h-10 rounded-full"
                    style={{ backgroundColor: colors.textSecondary + '15' }}>
                    <MaterialCommunityIcons
                        name={toolbarExpanded ? 'chevron-down' : 'apps'}
                        size={20}
                        color={colors.textSecondary}
                    />
                    <Text className="text-sm leading-5 font-medium" style={{ color: colors.textSecondary }}>
                        {toolbarExpanded ? t.room.collapse : t.redPacket.room.tools}
                    </Text>
                </PressableFeedback>

                <PressableFeedback
                    onPress={toggleMute}
                    className="flex-1 flex-row items-center justify-center gap-1.5 h-10 rounded-full"
                    style={{ backgroundColor: colors.textSecondary + '10' }}>
                    <MaterialCommunityIcons
                        name={muted ? 'bell-off-outline' : 'bell-outline'}
                        size={20}
                        color={muted ? colors.primary : colors.textSecondary}
                    />
                    <Text className="text-sm leading-5 font-medium" style={{ color: muted ? colors.primary : colors.textSecondary }}>
                        {muted ? t.redPacket.room.mute : t.redPacket.room.unmute}
                    </Text>
                </PressableFeedback>
            </View>

            {toolbarExpanded && (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 12, gap: 12, paddingBottom: 8 }}
                >
                    <RedPacketQuotaBadge channelNs={channelNs} />
                    <GameIdBadge channelNs={channelNs} />
                    {toolbarItems.map((item) => (
                        <PressableFeedback
                            key={item.key}
                            onPress={() => {
                                hapticLight();
                                if (item.onPress) item.onPress();
                                else if (item.route) pushRoute(item.route);
                            }}
                            className="items-center gap-1 py-1 min-w-[56px]">
                            <View
                                className="w-9 h-9 rounded-full items-center justify-center"
                                style={{ backgroundColor: colors.primary + '12' }}>
                                <MaterialCommunityIcons name={item.icon as any} size={18} color={colors.primary} />
                            </View>
                            <Text className="text-[11px] leading-4 font-medium" style={{ color: colors.textSecondary }}>
                                {item.label(t)}
                            </Text>
                        </PressableFeedback>
                    ))}
                </ScrollView>
            )}
        </View>
    );

    // 安卓上跳过 BlurView，用半透明背景替代，避免实时模糊的 GPU 开销
    if (Platform.OS === 'android') {
        return <View onLayout={handleLayout} style={barStyle}>{content}</View>;
    }

    return (
        <BlurView
            intensity={BLUR_CONFIG.intensity}
            tint={isDark ? 'dark' : 'light'}
            experimentalBlurMethod={BLUR_CONFIG.blurMethod}
            blurReductionFactor={BLUR_CONFIG.blurReductionFactor}
            onLayout={handleLayout}
            style={barStyle}>
            {content}
        </BlurView>
    );
});
