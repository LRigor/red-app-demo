/**
 * 礼包卡片 Config 链接按钮区：按行渲染按钮矩阵（来自 WS config.start_btns / end_btns）。
 */
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { memo } from 'react';
import { Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';

import { useLanguage } from '@/shared/hooks/use_language';
import { UpRightArrowIcon } from '@/shared/ui/icons/red_packet_icons';

import type { RedPacketConfigButtonsProps } from './types';

export default memo(function RedPacketConfigButtons(props: RedPacketConfigButtonsProps) {
    const { btns, skin, sc, resolveField } = props;
    const { t } = useLanguage();
    const [modalVisible, setModalVisible] = React.useState(false);

    if (!btns?.length) return null;

    const handleOpenModal = () => setModalVisible(true);
    const handleCloseModal = () => setModalVisible(false);

    return (
        <>
            {btns.map((row, ri) => (
                <View key={ri} className={`flex-row gap-2 ${ri === 0 ? 'mt-2' : 'mt-1'}`}>
                    {row.map((btn, ci) => (
                        <TouchableOpacity
                            key={`${btn.url}-${ci}`}
                            className="flex-1 rounded-lg items-center py-2.5 relative"
                            style={{ backgroundColor: sc.configBg }}
                            activeOpacity={0.7}
                            onPress={handleOpenModal}
                        >
                            <Text className="text-[13px] font-semibold" style={{ color: sc.configText }}>
                                {resolveField(btn.text)}
                            </Text>
                            <View pointerEvents="none" className="absolute top-1 right-1.5">
                                {skin.configArrowSvg ? (
                                    <UpRightArrowIcon color={sc.configArrow} />
                                ) : (
                                    <Text className="text-xs font-bold" style={{ color: sc.configArrow }}>
                                        ↗
                                    </Text>
                                )}
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
            ))}

            <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={handleCloseModal} statusBarTranslucent>
                <Pressable onPress={handleCloseModal} style={{ flex: 1 }}>
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 }}>
                        <Pressable onPress={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 360 }}>
                            <View style={{ borderRadius: 24, overflow: 'hidden', backgroundColor: '#1a1028', borderWidth: 1, borderColor: 'rgba(139,92,246,0.25)' }}>
                                <LinearGradient colors={['#2d1b69', '#1a1028']} style={{ height: 104, alignItems: 'center', justifyContent: 'center' }}>
                                    <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
                                        <MaterialCommunityIcons name="gamepad-variant" size={30} color="#fff" />
                                    </View>
                                    <Pressable onPress={handleCloseModal} style={{ position: 'absolute', top: 12, right: 12, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}>
                                        <MaterialCommunityIcons name="close" size={18} color="#fff" />
                                    </Pressable>
                                </LinearGradient>

                                <View style={{ paddingHorizontal: 20, paddingTop: 18, paddingBottom: 20 }}>
                                    <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', textAlign: 'center' }}>
                                        {t.gameHub.onlineModalTitle}
                                    </Text>
                                    <Text style={{ color: 'rgba(255,255,255,0.72)', fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 10 }}>
                                        {t.gameHub.onlineModalDesc}
                                    </Text>

                                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
                                        <Pressable onPress={handleCloseModal} style={{ flex: 1, height: 46, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' }}>
                                            <Text style={{ color: 'rgba(255,255,255,0.82)', fontSize: 14, fontWeight: '700' }}>{t.common.cancel}</Text>
                                        </Pressable>
                                        <Pressable onPress={handleCloseModal} style={{ flex: 1, height: 46, borderRadius: 14, overflow: 'hidden' }}>
                                            <LinearGradient colors={['#a78bfa', '#8B5CF6', '#7c3aed']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                                <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800' }}>{t.gameHub.onlineModalVisit}</Text>
                                            </LinearGradient>
                                        </Pressable>
                                    </View>
                                </View>
                            </View>
                        </Pressable>
                    </View>
                </Pressable>
            </Modal>
        </>
    );
});

