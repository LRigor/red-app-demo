import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { PressableFeedback } from 'heroui-native';
import React, { memo } from 'react';
import { Image, Platform, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { openGame } from '@/shared/consts/navigation';
import { NAV_BAR_HEIGHT } from '@/shared/consts/tab';
import { BLUR_CONFIG } from '@/shared/styles/app';
import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';
import { hapticLight } from '@/shared/utility/xhaptic';
import { resolveChatAvatarSource } from '@/shared/utility/xasset/resolve_chat_avatar_source';
import { isImageIcon, resolveIconUrl } from '@/shared/utility/xmedia/icon_url';

interface ChannelHeaderProps {
    name?: string;
    icon?: string;
    description?: string;
    /** 当前频道关联的游戏平台 ns（channel.ns） */
    channelNs?: number;
    onlineCount: number;
}

export default memo(function ChannelHeader({ name, icon, description, channelNs, onlineCount }: ChannelHeaderProps) {
    const insets = useSafeAreaInsets();
    const { colors, isDark } = useTheme();
    const { t } = useLanguage();
    const iconSource = resolveChatAvatarSource(icon);

    const handleTitlePress = () => {
        if (channelNs) {
            openGame(channelNs);
        }
    };

    const handleBackPress = () => { hapticLight(); router.back(); };

    const headerStyle = {
        position: 'absolute' as const, zIndex: 10, left: 0, right: 0, top: 0,
        paddingTop: insets.top,
        backgroundColor: BLUR_CONFIG.background(isDark),
    };

    const headerContent = (
        <View className="flex-row items-center px-1" style={{ height: NAV_BAR_HEIGHT }}>
            <PressableFeedback
                className="w-11 h-11 items-center justify-center z-1"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                onPress={handleBackPress}
            >
                <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
            </PressableFeedback>
            <PressableFeedback
                className="absolute left-11 right-11 top-0 bottom-0 flex-row items-center justify-center gap-2.5"
                isDisabled={!channelNs}
                onPress={handleTitlePress}
            >
                {iconSource ? (
                    <Image source={iconSource} className="w-7 h-7 rounded-md" />
                ) : icon && isImageIcon(icon) ? (
                    <Image source={{ uri: resolveIconUrl(icon) }} className="w-7 h-7 rounded-md" />
                ) : (
                    <Text className="text-xl">{icon ?? '🧧'}</Text>
                )}
                <View className="items-center">
                    <Text className="text-sm leading-5 font-bold text-foreground">
                        {name ?? t.chatList.channelFallback}
                    </Text>
                    {(onlineCount > 0 || !!description) && (
                        <Text className="text-[10px] leading-4" style={{ color: onlineCount > 0 ? colors.primary : colors.textSecondary }}>
                            {onlineCount > 0 ? `${onlineCount} ${t.chatList.online}` : description}
                        </Text>
                    )}
                </View>
            </PressableFeedback>
        </View>
    );

    // 安卓上跳过 BlurView，用半透明背景替代
    if (Platform.OS === 'android') {
        return <View style={headerStyle}>{headerContent}</View>;
    }

    return (
        <BlurView
            intensity={BLUR_CONFIG.intensity}
            tint={isDark ? 'dark' : 'light'}
            experimentalBlurMethod={BLUR_CONFIG.blurMethod}
            blurReductionFactor={BLUR_CONFIG.blurReductionFactor}
            style={headerStyle}
        >
            {headerContent}
        </BlurView>
    );
});
