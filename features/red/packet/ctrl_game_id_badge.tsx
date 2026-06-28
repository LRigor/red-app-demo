/**
 * GameID 复制徽章：展示当前用户绑定的游戏 ID，点击一键复制。
 * 与工具栏按钮对齐（圆形图标 + 下方文字），风格参照 ctrl_quota_badge。
 */
import * as Clipboard from 'expo-clipboard'; // 剪贴板
import React, { memo, useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import useSWR from 'swr';
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';

import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast';
import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';
import { fetchPlatformDetail } from '@/service/api/api_game';
import { hapticLight } from '@/shared/utility/xhaptic';

interface Props {
    /** 当前频道关联的游戏平台 ns（channel.ns） */
    channelNs?: number;
}

/** 游戏 ID SVG 图标：身份卡片 + "ID" 文字 */
function GameIdIcon({ gameId, color, dimmed }: { gameId: string | undefined; color: string; dimmed: boolean }) {
    const display = gameId || 'ID';
    const fontSize = display.length > 6 ? 5.5 : display.length > 4 ? 6.5 : 8;
    const fillColor = dimmed ? '#94A3B8' : color;
    return (
        <Svg width={28} height={28} viewBox="0 0 36 36">
            {/* 卡片主体 */}
            <Rect x="4" y="6" width="28" height="24" rx="4" fill={dimmed ? '#CBD5E1' : '#3B82F6'} />
            {/* 头像圆 */}
            <Circle cx="13" cy="15" r="4" fill={dimmed ? '#E2E8F0' : '#93C5FD'} />
            {/* 头像身体弧 */}
            <Path d="M7 24 Q13 19 19 24" fill={dimmed ? '#E2E8F0' : '#93C5FD'} />
            {/* ID 文字区 */}
            <Rect x="20" y="11" width="10" height="7" rx="1.5" fill="rgba(255,255,255,0.92)" />
            <SvgText
                x="25" y="14.5" dy="1"
                textAnchor="middle" alignmentBaseline="central"
                fontSize={7} fontWeight="bold" fill={fillColor}
            >
                ID
            </SvgText>
            {/* 底部 gameId 缩写 */}
            <Rect x="6" y="24" width="24" height="4" rx="1" fill="rgba(255,255,255,0.85)" />
            <SvgText
                x="18" y="26" dy="0.5"
                textAnchor="middle" alignmentBaseline="central"
                fontSize={fontSize} fontWeight="bold" fill={dimmed ? '#94A3B8' : '#1E40AF'}
            >
                {display.length > 8 ? display.slice(0, 7) + '…' : display}
            </SvgText>
        </Svg>
    );
}

export default memo(function GameIdBadge({ channelNs }: Props) {
    const { colors } = useTheme();
    const { t } = useLanguage();
    const toast = useAppleToast();
    const room = t.redPacket.room;

    // SWR 获取平台详情（含绑定的 gameId）
    const { data } = useSWR(
        channelNs ? ['game-id-badge', channelNs] as const : null,
        async ([, ns]) => {
            const detail = await fetchPlatformDetail({ ns });
            return detail.binding?.gameId || null;
        },
        { revalidateOnFocus: false },
    );

    const gameId = data ?? undefined;
    const bound = !!gameId;

    const handlePress = useCallback(async () => {
        hapticLight();
        if (!gameId) {
            toast.warning(room.gameIdNotBound);
            return;
        }
        await Clipboard.setStringAsync(gameId);
        toast.success(room.gameIdCopied.replace('{id}', gameId));
    }, [gameId, room, toast]);

    return (
        <View className="items-center gap-1 py-1 min-w-[56px]">
            <Pressable
                className="w-9 h-9 items-center justify-center"
                onPress={handlePress}
            >
                <View
                    className="w-9 h-9 rounded-full items-center justify-center overflow-hidden"
                    style={{ backgroundColor: (bound ? colors.primary : '#94A3B8') + '12' }}
                >
                    <GameIdIcon gameId={gameId} color={colors.primary} dimmed={!bound} />
                </View>
            </Pressable>
            <Text className="text-[11px] leading-4 font-medium" style={{ color: colors.textSecondary }}>
                {room.gameIdLabel}
            </Text>
        </View>
    );
});
