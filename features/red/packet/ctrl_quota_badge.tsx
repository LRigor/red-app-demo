/**
 * 礼包道具次数徽章：独立组件，内部自行管理 SWR 数据。
 * 与工具栏按钮对齐（圆形图标 + 下方文字），右上角旋转刷新按钮。
 */
import React, { memo, useCallback, useEffect, useRef } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';

import { useRedPacketQuota } from './use_quota';
import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast';
import Fireflies from '@/shared/ui/fireflies';
import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';
import { hapticLight } from '@/shared/utility/xhaptic';

interface Props {
    /** 当前频道关联的游戏平台 ns（channel.ns） */
    channelNs?: number;
}

/** 可爱礼包 + 次数 SVG 图标 */
function RedPacketQuotaIcon({ count, color }: { count: number | undefined; color: string }) {
    const display = count !== undefined ? (count > 999 ? '999+' : String(count)) : '...';
    const fontSize = display.length > 3 ? 7 : display.length > 2 ? 8 : 9;
    return (
        <Svg width={28} height={28} viewBox="0 0 36 36">
            {/* 礼包主体 */}
            <Rect x="6" y="5" width="24" height="26" rx="4" fill="#E74C3C" />
            {/* 礼包封口翻盖 */}
            <Path d="M6 13 Q18 22 30 13 L30 9 Q30 5 26 5 L10 5 Q6 5 6 9 Z" fill="#C0392B" />
            {/* 封口金币圆 */}
            <Circle cx="18" cy="15" r="5.5" fill="#FFD700" />
            {/* 次数文字（白底 + 深色字，高对比） */}
            <Rect x="8" y="20" width="20" height="9" rx="2" fill="rgba(255,255,255,0.92)" />
            <SvgText
                x="18" y="24.5"
                dy="1"
                textAnchor="middle"
                alignmentBaseline="central"
                fontSize={fontSize}
                fontWeight="bold"
                fill="#991B1B"
            >
                {display}
            </SvgText>
            {/* 底部装饰线 */}
            <Path d="M12 25 H24" stroke="#FFD700" strokeWidth="0.8" opacity={0.6} />
        </Svg>
    );
}

export default memo(function RedPacketQuotaBadge({ channelNs }: Props) {
    const { quota, loading, refresh } = useRedPacketQuota(channelNs);
    const { colors } = useTheme();
    const { t } = useLanguage();
    const toast = useAppleToast();

    // 数字变化时缩放弹跳
    const scale = useSharedValue(1);
    const prevQuota = useRef(quota);

    useEffect(() => {
        if (quota !== undefined && prevQuota.current !== undefined && quota !== prevQuota.current) {
            scale.value = withSequence(
                withTiming(1.25, { duration: 120 }),
                withTiming(1, { duration: 180 }),
            );
        }
        prevQuota.current = quota;
    }, [quota]);

    const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(() => () => { if (toastTimerRef.current) clearTimeout(toastTimerRef.current); }, []);

    const handleRefresh = useCallback(() => {
        hapticLight();
        refresh();
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => {
            toastTimerRef.current = null;
            const count = prevQuota.current ?? 0;
            toast.success(t.redPacket.room.quotaToast.replace('{count}', String(count)));
        }, 800);
    }, [refresh, t, toast]);

    return (
        <View className="items-center gap-1 py-1 min-w-[56px]">
            {/* 萤火虫 + 可点击图标区（外层溢出可见让萤火虫飞出圆外） */}
            <Pressable
                className="w-9 h-9 items-center justify-center"
                style={{ overflow: 'visible' }}
                onPress={handleRefresh}
            >
                <Fireflies />
                <View
                    className="w-9 h-9 rounded-full items-center justify-center overflow-hidden"
                    style={{ backgroundColor: colors.primary + '12' }}
                >
                    <Animated.View style={iconStyle}>
                        <RedPacketQuotaIcon count={quota} color={colors.primary} />
                    </Animated.View>
                </View>
            </Pressable>
            <Text className="text-[11px] leading-4 font-medium" style={{ color: colors.textSecondary }}>
                {t.redPacket.room.quota}
            </Text>
        </View>
    );
});
