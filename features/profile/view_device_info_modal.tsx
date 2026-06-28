import * as Clipboard from 'expo-clipboard';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // 关闭图标（替代 Paper IconButton）
import React, { useCallback, useEffect } from 'react';
import { useImmer } from 'use-immer';
import { Modal, ScrollView, Text, View } from 'react-native';
import { PressableFeedback } from 'heroui-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // 获取安全区距离

import { useLanguage } from '@/shared/hooks/use_language'; // 国际化：t.xxx 获取当前语言的文案
import { useTheme } from '@/shared/hooks/use_theme'; // 主题：colors 对象包含所有主题色值
import type { DeviceInfoRow } from '@/shared/types/device_info';
import { collectDeviceInfoRows } from '@/shared/utility/xdevice/collect_device_info'; // 设备信息采集（与 App 状态页同源）

interface Props {
    visible: boolean;
    onDismiss: () => void;
}

export default function DeviceInfoModal({ visible, onDismiss }: Props) {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const { t } = useLanguage();

    const [deviceInfo, setDeviceInfo] = useImmer<DeviceInfoRow[]>([]);

    useEffect(() => {
        if (visible) {
            collectDeviceInfoRows().then(setDeviceInfo);
        }
    }, [visible]);

    const handleCopyAll = useCallback(async () => {
        const info = await collectDeviceInfoRows();
        const text = info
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
                            {t.profile.deviceInfoTitle}
                        </Text>
                        <PressableFeedback onPress={handleCopyAll} style={{ padding: 4, minWidth: 56, alignItems: 'flex-end' }}>
                            <Text style={{ color: colors.primary, fontSize: 14 }}>{t.profile.copyAll}</Text>
                        </PressableFeedback>
                    </View>
                    <ScrollView style={{ paddingHorizontal: 16 }}>
                        {deviceInfo.map((row) =>
                            row.value ? (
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
