import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import useSWR from 'swr';

import { SWR_DIALOG_LIST } from '@/shared/consts/swr_keys';
import { openChannel } from '@/shared/consts/navigation';
import { useTheme } from '@/shared/hooks/use_theme';
import { useUser } from '@/shared/hooks/use_user';
import type { ChannelMsgItem } from '@/shared/types/channel';
import type { DialogItem } from '@/shared/types/dialog';
import { WsMsgType } from '@/shared/types/ws_message';
import { fetchDialogList } from '@/service/api/api_dialog';
import { updateDialogLastMsg } from '@/service/db/dialog_repo';
import { upsertMessages } from '@/service/db/message_repo';
import { appendMockAdminPacket } from '@/service/mock/mock_backend';
import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast';
import { resolveChatAvatarSource } from '@/shared/utility/xasset/resolve_chat_avatar_source';
import { hapticLight } from '@/shared/utility/xhaptic';
import { useLanguage } from '@/shared/hooks/use_language';

const BACKDROP = ['#fff2fb', '#f4ecff', '#eef7ff'];

export default function AdminPage() {
    const { colors } = useTheme();
    const { t } = useLanguage();
    const at = t.admin;
    const { token } = useUser();
    const toast = useAppleToast();

    const dialogKey = token ? `${SWR_DIALOG_LIST}:${token}` : null;
    const { data: dialogs = [], mutate, isLoading } = useSWR<DialogItem[]>(
        dialogKey,
        async () => {
            const res = await fetchDialogList();
            return res.list ?? [];
        },
    );

    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [message, setMessage] = useState('');
    const [amount, setAmount] = useState('');
    const [sending, setSending] = useState(false);

    const selectedDialog = useMemo(
        () => dialogs.find((item) => item.peerId === selectedId) ?? dialogs[0] ?? null,
        [dialogs, selectedId],
    );

    const backdropColors = BACKDROP as [string, string, string];
    const quickNotes = useMemo(() => [
        at.quickNote1,
        at.quickNote2,
        at.quickNote3,
    ], [at.quickNote1, at.quickNote2, at.quickNote3]);

    const amountText = amount.trim();
    const amountValue = Number(amountText);
    const isAmountValid = Number.isInteger(amountValue) && amountValue > 0;

    const handleSend = useCallback(async () => {
        if (!selectedDialog || !message.trim() || !isAmountValid || sending) {
            if (message.trim() && !isAmountValid) toast.warning(at.amountInvalid);
            return;
        }
        setSending(true);
        try {
            const text = message.trim();
            const result = appendMockAdminPacket(selectedDialog.peerId, text, 'Cute Admin', amountValue);
            if (!result?.message) return;

            const adminMessage: ChannelMsgItem = {
                type: WsMsgType.NewRedPacket,
                cid: selectedDialog.peerId,
                pts: result.message.pts,
                from: result.message.from,
                data: result.message.data,
                views: result.message.views,
                reactions: result.message.reactions,
                ts: result.message.ts,
            };

            await Promise.all([
                upsertMessages(selectedDialog.peerId, selectedDialog.cfChannel, [adminMessage]),
                updateDialogLastMsg(selectedDialog.cfChannel, adminMessage),
            ]);

            await mutate(result.list as DialogItem[], { revalidate: false });
            setMessage('');
            setAmount('');
            hapticLight();
            toast.success(at.sentToast);
        } finally {
            setSending(false);
        }
    }, [amountValue, at.amountInvalid, at.sentToast, isAmountValid, message, mutate, selectedDialog, sending, toast]);

    const canSend = !!selectedDialog && message.trim().length > 0 && isAmountValid && !sending;

    return (
        <View className="flex-1" style={{ backgroundColor: BACKDROP[0] }}>
            <LinearGradient colors={backdropColors} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
            <Animated.View entering={FadeIn.duration(500)} style={{ position: 'absolute', top: 70, right: -20, width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(244,114,182,0.18)' }} />
            <Animated.View entering={FadeIn.delay(200).duration(500)} style={{ position: 'absolute', top: 180, left: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(168,85,247,0.14)' }} />

            <ScrollView contentContainerStyle={{ paddingTop: 64, paddingHorizontal: 16, paddingBottom: 40 }} showsVerticalScrollIndicator>
                <Animated.View entering={FadeInDown.duration(450)} className="mb-4">
                    <Text className="text-3xl font-black text-foreground">{at.title}</Text>
                    <Text className="text-sm text-muted mt-1">{at.subtitle}</Text>
                </Animated.View>

                <View className="rounded-[28px] overflow-hidden border border-white/60 bg-white/70">
                    <LinearGradient colors={['#fff7fb', '#fdf2ff', '#f1f5ff']} style={{ padding: 16 }}>
                        <View className="flex-row items-center justify-between mb-3">
                            <View>
                                <Text className="text-base font-bold text-foreground">{at.chooseChannel}</Text>
                                <Text className="text-[12px] text-muted">{at.chooseChannelHint}</Text>
                            </View>
                            <View className="flex-row items-center gap-2 rounded-full bg-white/80 px-3 py-1.5">
                                <View className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                                <Text className="text-[12px] font-semibold text-foreground">{at.liveDemo}</Text>
                            </View>
                        </View>

                        <FlatList
                            data={dialogs}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(item) => `${item.peerType}-${item.peerId}`}
                            contentContainerStyle={{ gap: 10, paddingVertical: 4 }}
                            renderItem={({ item }) => {
                                const active = item.peerId === selectedDialog?.peerId;
                                return (
                                    <Pressable
                                        onPress={() => setSelectedId(item.peerId)}
                                        style={{
                                            width: 128,
                                            borderRadius: 20,
                                            padding: 12,
                                            backgroundColor: active ? 'rgba(139,92,246,0.16)' : 'rgba(255,255,255,0.75)',
                                            borderWidth: 1,
                                            borderColor: active ? 'rgba(139,92,246,0.28)' : 'rgba(255,255,255,0.9)',
                                        }}>
                                        <View className="flex-row items-center justify-between mb-2">
                                            <Image source={resolveChatAvatarSource(item.icon)} style={{ width: 32, height: 32, borderRadius: 16 }} />
                                        </View>
                                        <Text className="text-[13px] font-bold text-foreground" numberOfLines={1}>{item.name}</Text>
                                        <Text className="text-[11px] text-muted mt-1" numberOfLines={2}>{item.description || at.channelFallback}</Text>
                                    </Pressable>
                                );
                            }}
                        />
                    </LinearGradient>
                </View>

                <View className="mt-4 rounded-[28px] overflow-hidden border border-white/60 bg-white/70">
                    <LinearGradient colors={['#ffffff', '#fff6fb']} style={{ padding: 16 }}>
                        <View className="flex-row items-center justify-between mb-3">
                            <View>
                                <Text className="text-base font-bold text-foreground">{at.writePacket}</Text>
                                <Text className="text-[12px] text-muted">{at.writePacketHint}</Text>
                            </View>
                            {selectedDialog ? (
                                <Pressable onPress={() => openChannel(selectedDialog.peerId)}>
                                    <Text className="text-[12px] font-semibold text-primary">{at.openChannel}</Text>
                                </Pressable>
                            ) : null}
                        </View>

                        <View className="rounded-[22px] bg-white px-4 py-3 border border-[#f2e8ff]">
                            <Text className="text-[11px] font-semibold text-muted mb-2">{at.preview}</Text>
                            <Text className="text-sm text-foreground" numberOfLines={2}>
                                {message.trim() || at.previewPlaceholder}
                            </Text>
                            <View className="mt-3 flex-row items-center justify-between rounded-2xl bg-[#fbf5ff] px-3 py-2">
                                <Text className="text-[11px] font-semibold text-muted">{at.amountLabel}</Text>
                                <Text className="text-[13px] font-bold text-foreground">
                                    {isAmountValid ? `${amountValue.toLocaleString()} IDR` : at.amountPlaceholder}
                                </Text>
                            </View>
                        </View>

                        <View className="mt-3">
                            <Text className="text-[12px] font-semibold text-foreground mb-2">{at.amountLabel}</Text>
                            <TextInput
                                value={amount}
                                onChangeText={(value) => setAmount(value.replace(/[^\d]/g, ''))}
                                placeholder={at.amountPlaceholder}
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="number-pad"
                                style={{ minHeight: 56 }}
                                className="rounded-[22px] bg-white px-4 py-4 text-[15px] text-foreground border border-[#f2e8ff]"
                            />
                            <Text className="mt-2 text-[11px] text-muted">{at.amountHint}</Text>
                        </View>

                        <TextInput
                            value={message}
                            onChangeText={setMessage}
                            placeholder={at.inputPlaceholder}
                            placeholderTextColor={colors.textSecondary}
                            multiline
                            style={{ minHeight: 92, textAlignVertical: 'top' }}
                            className="mt-3 rounded-[22px] bg-white px-4 py-4 text-[15px] text-foreground border border-[#f2e8ff]"
                        />

                        <View className="flex-row flex-wrap gap-2 mt-3">
                            {quickNotes.map((note) => (
                                <Pressable key={note} onPress={() => setMessage(note)} className="rounded-full bg-white/80 px-3 py-2 border border-[#f2e8ff]">
                                    <Text className="text-[12px] font-semibold text-foreground">{note}</Text>
                                </Pressable>
                            ))}
                        </View>

                        <Pressable
                            onPress={handleSend}
                            disabled={!canSend}
                            style={{ opacity: canSend ? 1 : 0.5 }}
                            className="mt-4 h-12 rounded-full overflow-hidden">
                            <LinearGradient colors={['#f472b6', '#a855f7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}>
                                <MaterialCommunityIcons name="send" size={18} color="#fff" />
                                <Text className="text-white font-extrabold">{at.sendPacket}</Text>
                            </LinearGradient>
                        </Pressable>
                    </LinearGradient>
                </View>

                <View className="mt-4 rounded-[28px] overflow-hidden border border-white/60 bg-white/70 p-4">
                    <Text className="text-base font-bold text-foreground mb-2">{at.currentSelection}</Text>
                    {selectedDialog ? (
                        <View className="flex-row items-center gap-3">
                            <Image source={resolveChatAvatarSource(selectedDialog.icon)} style={{ width: 44, height: 44, borderRadius: 22 }} />
                            <View className="flex-1">
                                <Text className="text-[14px] font-bold text-foreground" numberOfLines={1}>{selectedDialog.name}</Text>
                                <Text className="text-[12px] text-muted" numberOfLines={2}>
                                    {String(selectedDialog.lastMsg?.data?.title ?? selectedDialog.description ?? at.readyFallback)}
                                </Text>
                            </View>
                        </View>
                    ) : (
                        <Text className="text-[13px] text-muted">{isLoading ? at.loadingChannels : at.noChannels}</Text>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}
