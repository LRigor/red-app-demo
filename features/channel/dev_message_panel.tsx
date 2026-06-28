import { PressableFeedback } from 'heroui-native';
import React, { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useImmer } from 'use-immer';

import { useTheme } from '@/shared/hooks/use_theme';
import {
    WS_STATE_CONNECTED,
    WS_STATE_CONNECTING,
} from '@/shared/consts/ws'; // 调试面板状态色与文案
import { useWsChannelList, useWsChannelMessages, useWsConnection } from '@/shared/hooks/ws/ws_store';
import { publish } from '@/service/centrifugo';
import type { SentLog } from '@/shared/types/channel';
import { useLanguage } from '@/shared/hooks/use_language';

let sentIdCounter = 0;

function formatTime(ts: number) {
    const d = new Date(ts);
    return [d.getHours(), d.getMinutes(), d.getSeconds()]
        .map((n) => String(n).padStart(2, '0'))
        .join(':');
}

interface Props {
    cfChannel: string;
}

export default function DevMessagePanel({ cfChannel }: Props) {
    const { colors } = useTheme();
    const { t } = useLanguage();
    const dt = t.devPanel;
    const { connected, wsState, reconnect } = useWsConnection();
    const { loading, error, channels } = useWsChannelList();
    const messages = useWsChannelMessages();

    const [sentLogs, setSentLogs] = useImmer<SentLog[]>([]);
    const [message, setMessage] = useImmer('');
    const [sending, setSending] = useImmer(false);

    const channelMessages = useMemo(
        () => messages.filter((m) => m.channel === cfChannel),
        [messages, cfChannel],
    );

    const handleSend = useCallback(async () => {
        if (!cfChannel || !message.trim()) return;

        setSending(true);
        try {
            const payload = { text: message.trim(), from: 'app-debug', ts: Date.now() };
            await publish(cfChannel, payload);

            setSentLogs((prev) => [
                { id: ++sentIdCounter, time: formatTime(Date.now()), data: JSON.stringify(payload) },
                ...prev,
            ]);
            setMessage('');
        } catch (err) {
            setSentLogs((prev) => [
                { id: ++sentIdCounter, time: formatTime(Date.now()), data: `❌ ${dt.sendFailed}: ${err instanceof Error ? err.message : String(err)}` },
                ...prev,
            ]);
        } finally {
            setSending(false);
        }
    }, [cfChannel, dt.sendFailed, message]);

    const canSend = connected && cfChannel && message.trim() && !sending;

    const allLogs = useMemo(() => {
        const received = channelMessages.map((m) => ({
            key: `r-${m.id}`,
            time: formatTime(m.timestamp),
            text: `📨 [${m.channel}] ${JSON.stringify(m.data)}`,
            ts: m.timestamp,
        }));
        const sent = sentLogs.map((s) => ({
            key: `s-${s.id}`,
            time: s.time,
            text: `🚀 → ${s.data}`,
            ts: 0,
        }));
        return [...received, ...sent].sort((a, b) => {
            if (a.time > b.time) return -1;
            if (a.time < b.time) return 1;
            return 0;
        });
    }, [channelMessages, sentLogs]);

    const statusColor =
        wsState === WS_STATE_CONNECTED ? '#22c55e' :
            wsState === WS_STATE_CONNECTING ? '#eab308' :
                error ? '#ef4444' : '#9ca3af';
    const statusText =
        wsState === WS_STATE_CONNECTED ? dt.connected :
            wsState === WS_STATE_CONNECTING ? dt.connecting :
                error ? `${dt.error}: ${error}` : dt.disconnected;

    const handleClearSentLogs = () => { setSentLogs([]); };

    return (
        <View className="mx-4 mt-4 mb-3 gap-4">
            {/* 连接状态 */}
            <View className="bg-card rounded-xl p-4">
                <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center gap-1.5">
                        <View className="w-2 h-2 rounded-full" style={{ backgroundColor: statusColor }} />
                        <Text className="text-base font-bold text-foreground">{statusText}</Text>
                    </View>
                    <PressableFeedback onPress={reconnect}>
                        <Text className="text-[13px] text-primary">{dt.reconnect}</Text>
                    </PressableFeedback>
                </View>
                <Text className="text-[11px] text-muted mb-1">
                    {dt.channel}: {cfChannel || dt.none} | {dt.subscribed}: {channels.length} {dt.channelUnit}
                </Text>
            </View>

            {/* 发送区域 */}
            <View className="bg-card rounded-xl p-4">
                <Text className="text-base font-bold text-foreground mb-3">{dt.publishTitle}</Text>
                <TextInput
                    className="rounded-lg px-3 py-2.5 text-[13px] text-muted bg-background mb-2.5 border border-border"
                    style={{ outlineStyle: 'none' } as any}
                    value={cfChannel}
                    editable={false}
                />
                <TextInput
                    className="rounded-lg px-3 py-2.5 text-sm text-foreground bg-background mb-2.5 border border-border"
                    style={{ outlineStyle: 'none' } as any}
                    placeholder={dt.messagePlaceholder}
                    placeholderTextColor={colors.textSecondary}
                    value={message}
                    onChangeText={setMessage}
                    onSubmitEditing={handleSend}
                    returnKeyType="send"
                />
                <PressableFeedback
                    className="rounded-lg py-3 items-center"
                    style={{ backgroundColor: '#4caf50', opacity: canSend ? 1 : 0.5 }}
                    isDisabled={!canSend}
                    onPress={handleSend}
                >
                    <Text className="text-[15px] font-bold text-white">{dt.publish}</Text>
                </PressableFeedback>
            </View>

            {/* 消息日志 */}
            <View className="bg-card rounded-xl p-4">
                <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-base font-bold text-foreground">{dt.logsTitle}</Text>
                    <PressableFeedback onPress={handleClearSentLogs}>
                        <Text className="text-sm font-semibold text-primary">{dt.clearSent}</Text>
                    </PressableFeedback>
                </View>

                <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false} nestedScrollEnabled>
                    {allLogs.length === 0 ? (
                        <Text className="text-sm text-muted text-center py-5">{dt.noMessages}</Text>
                    ) : (
                        allLogs.map((log, idx) => (
                            <View
                                key={log.key}
                                className="mb-2.5 pb-2.5"
                                style={idx < allLogs.length - 1 ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border } : undefined}
                            >
                                <Text className="text-xs text-muted mb-0.5">{log.time}</Text>
                                <Text
                                    className="text-[13px] leading-[18px]"
                                    style={{ color: log.text.startsWith('🚀') ? '#4caf50' : colors.text }}
                                    selectable
                                >
                                    {log.text}
                                </Text>
                            </View>
                        ))
                    )}
                </ScrollView>
            </View>
        </View>
    );
}
