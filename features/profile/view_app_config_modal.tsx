/**
 * 应用运行时配置弹窗 — 展示 .env → APP_CONFIG 的所有运行时参数。
 * 与设备信息弹窗独立，便于开发阶段快速确认当前环境配置。
 */
import * as Clipboard from 'expo-clipboard';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { useCallback, useMemo } from 'react';
import { Modal, ScrollView, Text, View } from 'react-native';
import { PressableFeedback } from 'heroui-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';
import { collectAppConfigRows } from '@/shared/utility/xdevice/collect_device_info';

interface Props {
    visible: boolean;
    onDismiss: () => void;
}

export default function AppConfigModal({ visible, onDismiss }: Props) {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const { t } = useLanguage();

    const rows = useMemo(() => visible ? collectAppConfigRows() : [], [visible]);

    const handleCopyAll = useCallback(async () => {
        const text = collectAppConfigRows()
            .filter((r) => r.value)
            .map((r) => `${r.label}: ${r.value}`)
            .join('\n');
        await Clipboard.setStringAsync(text);
    }, []);

    return (
        <Modal visible={visible} onRequestClose={onDismiss} animationType="slide" transparent>
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' }}>
                <PressableFeedback style={{ flex: 1 }} onPress={onDismiss} />
                <View style={{ backgroundColor: colors.card, borderTopLeftRadius: 16, borderTopRightRadius: 16, maxHeight: '75%', paddingBottom: insets.bottom + 16 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 0.5, borderBottomColor: colors.border }}>
                        <PressableFeedback onPress={onDismiss} style={{ padding: 4, width: 36 }}>
                            <MaterialCommunityIcons name="close" size={20} color={colors.textSecondary} />
                        </PressableFeedback>
                        <Text style={{ flex: 1, textAlign: 'center', fontSize: 16, lineHeight: 24, fontWeight: '700', color: colors.text }}>
                            {t.profile.appConfig ?? '应用配置'}
                        </Text>
                        <PressableFeedback onPress={handleCopyAll} style={{ padding: 4, minWidth: 56, alignItems: 'flex-end' }}>
                            <Text style={{ color: colors.primary, fontSize: 14 }}>{t.profile.copyAll}</Text>
                        </PressableFeedback>
                    </View>
                    <ScrollView style={{ paddingHorizontal: 16 }}>
                        {rows.map((row) =>
                            row.value === '' ? (
                                <View key={row.label} style={{ paddingTop: 16, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: colors.primary + '30' }}>
                                    <Text style={{ fontSize: 13, fontWeight: '700', color: colors.primary, letterSpacing: 0.5 }}>
                                        {row.label.replace(/^──\s*/, '').replace(/\s*──$/, '')}
                                    </Text>
                                </View>
                            ) : row.value ? (
                                <View key={row.label} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: colors.border }}>
                                    <Text style={{ flex: 1, fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>
                                        {row.label}
                                    </Text>
                                    <Text style={{ flex: 2, textAlign: 'right', fontSize: 12, lineHeight: 16, color: colors.text, fontWeight: '500' }} selectable>
                                        {row.value}
                                    </Text>
                                </View>
                            ) : null,
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
