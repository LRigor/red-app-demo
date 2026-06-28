/**
 * 通用表情反应（TG 风格：每条消息最多一个 active emoji）。
 *
 * - 组件内部做乐观更新 + 回滚
 * - 业务侧通过 `onToggleRequest` 决定如何请求（点赞/取消/协议差异）
 * - `actionKey` 变化时重置本地状态（例如切换到另一条消息）
 */
import FontAwesome from '@expo/vector-icons/FontAwesome'; // 关闭 picker 的 × 图标
import { selectionAsync } from 'expo-haptics'; // 选中表情时的轻触觉反馈
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, Modal, Pressable, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withTiming,
} from 'react-native-reanimated';

import {
    EMOJI_REACTIONS_ACTIVE_BG,
    EMOJI_REACTIONS_CHIP_FONT_SIZE,
    EMOJI_REACTIONS_PICKER_COLUMNS,
    EMOJI_REACTIONS_PICKER_OPTIONS,
    EMOJI_REACTIONS_PICKER_WIDTH,
    EMOJI_REACTIONS_SYNC_BLOCK_MS,
} from '@/shared/ui/consts_emoji';
import { IS_WEB } from '@/shared/consts/platform';
import { emojiPickerStyles } from '@/shared/ui/styles_emoji_picker';

import type { ReactionItem } from '@/shared/types/channel';
import type { EmojiReactionsProps } from '@/shared/types/emoji_reactions';

function triggerHaptic() {
    if (!IS_WEB) void selectionAsync();
}

function getEmojiLineHeight(fontSize: number) {
    return Math.max(18, Math.round(fontSize * 1.35));
}

function reactionsToMap(list?: ReactionItem[]): { map: Record<string, number>; order: string[] } {
    const map: Record<string, number> = {};
    const order: string[] = [];
    list?.forEach((r) => {
        if (r.count > 0) {
            map[r.emoji] = r.count;
            order.push(r.emoji);
        }
    });
    return { map, order };
}

const ReactionChip = memo(function ReactionChip({
    emoji,
    count,
    active,
    chipBg,
    countColor,
    activeBg,
    fontSize,
    onPress,
}: {
    emoji: string;
    count: number;
    active: boolean;
    chipBg: string;
    countColor: string;
    activeBg: string;
    fontSize: number;
    onPress: () => void;
}) {
    const scale = useSharedValue(1);
    const prevActive = useRef(false);

    useEffect(() => {
        if (active && !prevActive.current) {
            scale.value = withSequence(withTiming(1.18, { duration: 280 }), withTiming(1, { duration: 500 }));
        }
        prevActive.current = active;
    }, [active, scale]);

    const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
    const textColor = active ? '#FFFFFF' : countColor;

    return (
        <Pressable
            className="px-1.5 py-0.5 rounded-[10] flex-row items-center gap-[3]"
            style={({ pressed }) => [
                { backgroundColor: active ? activeBg : chipBg },
                pressed && { opacity: 0.72, transform: [{ scale: 0.95 }] },
            ]}
            onPress={onPress}
        >
            <Animated.Text
                allowFontScaling={false}
                style={[{ fontSize, lineHeight: getEmojiLineHeight(fontSize), textAlign: 'center' }, animStyle]}
            >
                {emoji}
            </Animated.Text>
            <Text
                allowFontScaling={false}
                className="font-semibold"
                style={{ fontSize, lineHeight: getEmojiLineHeight(fontSize), color: textColor }}
            >
                {count}
            </Text>
        </Pressable>
    );
});

const EmojiPicker = memo(function EmojiPicker({
    activeEmoji,
    centered,
    anchorY,
    centerX,
    closeIconColor,
    options,
    columns,
    width,
    fontSize,
    activeBg,
    onPick,
    onClose,
}: {
    activeEmoji: string | null;
    centered?: boolean;
    anchorY?: number;
    centerX?: number;
    closeIconColor: string;
    options: readonly string[];
    columns: number;
    width: number;
    fontSize: number;
    activeBg: string;
    onPick: (emoji: string) => void;
    onClose: () => void;
}) {
    const { height: winH, width: winW } = Dimensions.get('window');
    const top = Math.max(8, Math.min((anchorY ?? 80) - 44, winH - 112));
    const left = Math.max(8, Math.min((centerX ?? winW / 2) - width / 2, winW - width - 8));

    const cols = columns;
    const rows = Math.ceil(options.length / cols);

    return (
        <Modal visible transparent animationType="fade" onRequestClose={onClose}>
            <Pressable className="absolute inset-0" onPress={onClose} />
            <View pointerEvents="box-none" className={centered ? 'absolute inset-0 items-center justify-center' : undefined}>
                <View
                    className="absolute rounded-2xl px-2.5 py-2 flex-row items-center gap-2 bg-card border-border"
                    style={[emojiPickerStyles.picker, { width }, centered ? { position: 'relative' as const } : { top, left }]}
                >
                    <View className="gap-1.5">
                        {Array.from({ length: rows }).map((_, rowIdx) => (
                            <View key={rowIdx} className="flex-row gap-1.5">
                                {options.slice(rowIdx * cols, (rowIdx + 1) * cols).map((emoji) => {
                                    const active = activeEmoji === emoji;
                                    return (
                                        <Pressable
                                            key={emoji}
                                            className="w-8 h-8 items-center justify-center rounded-[10]"
                                            style={({ pressed }) => [
                                                { overflow: 'hidden' },
                                                active && { backgroundColor: activeBg },
                                                pressed && { opacity: 0.7, transform: [{ scale: 0.88 }] },
                                            ]}
                                            onPress={() => onPick(emoji)}
                                        >
                                            <Text
                                                allowFontScaling={false}
                                                style={{
                                                    fontSize,
                                                    lineHeight: getEmojiLineHeight(fontSize),
                                                    textAlign: 'center',
                                                    color: active ? '#FFFFFF' : undefined,
                                                }}
                                            >
                                                {emoji}
                                            </Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        ))}
                    </View>
                    <Pressable
                        className="w-7 h-7 ml-1 rounded-[14] items-center justify-center bg-background border-[0.5px] border-border"
                        onPress={onClose}
                    >
                        <FontAwesome name="close" size={14} color={closeIconColor} />
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
});

export default memo(function EmojiReactions(props: EmojiReactionsProps) {
    const {
        actionKey,
        items,
        colors,
        isDark,
        chipBg,
        countColor,
        activeBg = EMOJI_REACTIONS_ACTIVE_BG,
        fontSize = EMOJI_REACTIONS_CHIP_FONT_SIZE,
        picker,
        behavior,
        onToggleRequest,
    } = props;

    const dark = isDark ?? false;
    const defaultChipBg = dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)';
    const defaultCountColor = dark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.45)';

    const syncBlockMs = behavior?.syncBlockMs ?? EMOJI_REACTIONS_SYNC_BLOCK_MS;
    const singleActive = behavior?.singleActive ?? true;

    const pickerVisible = picker?.visible ?? false;
    const pickerOptions = picker?.options ?? EMOJI_REACTIONS_PICKER_OPTIONS;
    const pickerColumns = picker?.columns ?? EMOJI_REACTIONS_PICKER_COLUMNS;
    const pickerWidth = picker?.width ?? EMOJI_REACTIONS_PICKER_WIDTH;
    const closeIconColor = picker?.closeIconColor ?? colors.textSecondary;

    const [reactionMap, setReactionMap] = useState<Record<string, number>>({});
    const [reactionOrder, setReactionOrder] = useState<string[]>([]);
    const [activeEmoji, setActiveEmoji] = useState<string | null>(null);

    const blockUntilRef = useRef(0);
    const keyRef = useRef<number | string | null>(null);

    useEffect(() => {
        const isNewKey = keyRef.current !== actionKey;
        keyRef.current = actionKey;

        if (isNewKey) {
            const { map, order } = reactionsToMap(items);
            setReactionMap(map);
            setReactionOrder(order);
            setActiveEmoji(null);
            blockUntilRef.current = 0;
            return;
        }

        if (Date.now() < blockUntilRef.current) return;
        const { map } = reactionsToMap(items);
        setReactionMap(map);
        setReactionOrder((prev) => {
            const kept = prev.filter((e) => map[e] != null);
            Object.keys(map).forEach((e) => { if (!kept.includes(e)) kept.push(e); });
            return kept;
        });
    }, [actionKey, items]);

    const handleToggle = useCallback(async (emoji: string) => {
        let prevActive: string | null = null;
        let prevMap: Record<string, number> = {};
        let prevOrder: string[] = [];

        setActiveEmoji((cur) => {
            prevActive = cur;
            if (!singleActive) return cur === emoji ? null : emoji;
            return cur === emoji ? null : emoji;
        });

        const willActivate = prevActive !== emoji;

        setReactionMap((cur) => {
            prevMap = cur;
            const next = { ...cur };

            if (singleActive && prevActive && prevActive !== emoji) {
                const dec = (next[prevActive] ?? 0) - 1;
                if (dec <= 0) delete next[prevActive]; else next[prevActive] = dec;
            }

            if (willActivate) {
                next[emoji] = (next[emoji] ?? 0) + 1;
            } else {
                const dec = (next[emoji] ?? 0) - 1;
                if (dec <= 0) delete next[emoji]; else next[emoji] = dec;
            }
            return next;
        });

        setReactionOrder((cur) => {
            prevOrder = cur;
            return willActivate ? [emoji, ...cur.filter((e) => e !== emoji)] : cur;
        });

        if (willActivate) triggerHaptic();
        picker?.onVisibleChange?.(false);
        blockUntilRef.current = Date.now() + syncBlockMs;

        if (!onToggleRequest) return;

        try {
            const updated = await onToggleRequest({ emoji, willActivate, prevActive });
            if (!updated) return;
            const { map, order } = reactionsToMap(updated);
            setReactionMap(map);
            setReactionOrder((prev) => {
                const kept = prev.filter((e) => map[e] != null);
                order.forEach((e) => { if (!kept.includes(e)) kept.push(e); });
                return kept;
            });
        } catch (err) {
            console.warn('[EmojiReactions] toggle failed:', err);
            setActiveEmoji(prevActive);
            setReactionMap(prevMap);
            setReactionOrder(prevOrder);
            blockUntilRef.current = 0;
        }
    }, [onToggleRequest, picker, singleActive, syncBlockMs]);

    const displayItems = reactionOrder
        .filter((emoji) => (reactionMap[emoji] ?? 0) > 0)
        .map((emoji) => ({ emoji, count: reactionMap[emoji], active: activeEmoji === emoji }));

    return (
        <View className="relative w-full">
            {displayItems.length > 0 && (
                <View className="flex-row flex-wrap items-center gap-1">
                    {displayItems.map((item) => (
                        <ReactionChip
                            key={item.emoji}
                            emoji={item.emoji}
                            count={item.count}
                            active={item.active}
                            chipBg={chipBg ?? defaultChipBg}
                            countColor={countColor ?? defaultCountColor}
                            activeBg={activeBg}
                            fontSize={fontSize}
                            onPress={() => handleToggle(item.emoji)}
                        />
                    ))}
                </View>
            )}

            {pickerVisible && (
                <EmojiPicker
                    activeEmoji={activeEmoji}
                    centered={picker?.centered}
                    anchorY={picker?.anchorY}
                    centerX={picker?.centerX}
                    closeIconColor={closeIconColor}
                    options={pickerOptions}
                    columns={pickerColumns}
                    width={pickerWidth}
                    fontSize={fontSize}
                    activeBg={activeBg}
                    onPick={handleToggle}
                    onClose={() => picker?.onVisibleChange?.(false)}
                />
            )}
        </View>
    );
});

