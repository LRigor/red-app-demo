import { router } from 'expo-router';
import React, { useState } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image, View } from 'react-native';
import { PressableFeedback } from 'heroui-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/hooks/use_theme';
import { hapticLight } from '@/shared/utility/xhaptic'; // 按钮轻触震动

interface Props {
    banner?: string;
    name: string;
    /** 是否显示返回按钮，默认 true */
    showBack?: boolean;
}

const GAME_BANNER_ASPECT_RATIO = 3 / 2;
const GAME_BANNER_FALLBACK_HEIGHT = 120;

export default function GameBanner({ banner, name, showBack = true }: Props) {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const [aspectRatio, setAspectRatio] = useState<number>(GAME_BANNER_ASPECT_RATIO);

    const handleBackPress = () => { hapticLight(); router.back(); };

    const handleImageLoad = (e: { nativeEvent: { source?: { width?: number; height?: number } } }) => {
        const src = e?.nativeEvent?.source;
        const w = src?.width ?? 0;
        const h = src?.height ?? 0;
        if (w > 0 && h > 0) setAspectRatio(w / h);
    };

    const backButton = showBack ? (
        <PressableFeedback
            style={{
                position: 'absolute', left: 8, top: insets.top + 4,
                width: 36, height: 36, borderRadius: 18,
                backgroundColor: 'rgba(0,0,0,0.3)',
                alignItems: 'center', justifyContent: 'center',
            }}
            onPress={handleBackPress}>
            <MaterialCommunityIcons name="arrow-left" size={20} color="#fff" />
        </PressableFeedback>
    ) : null;

    if (banner) {
        // 容器按图片真实宽高比自适应，配合 resizeMode="contain" 保证整张图完整可见且不变形
        return (
            <View style={{ width: '100%', aspectRatio, overflow: 'hidden', backgroundColor: '#000' }}>
                <Image
                    source={{ uri: encodeURI(banner) }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="contain"
                    onLoad={handleImageLoad}
                />
                {backButton}
            </View>
        );
    }

    return (
        <View
            style={{
                width: '100%', height: GAME_BANNER_FALLBACK_HEIGHT,
                backgroundColor: colors.primary + '15',
                alignItems: 'center', justifyContent: 'center',
                paddingTop: insets.top,
            }}>
            <MaterialCommunityIcons name="gamepad-variant" size={48} color={colors.primary} />
            {showBack && (
                <PressableFeedback
                    style={{
                        position: 'absolute', left: 8, top: insets.top + 4,
                        width: 36, height: 36, borderRadius: 18,
                        backgroundColor: 'rgba(0,0,0,0.1)',
                        alignItems: 'center', justifyContent: 'center',
                    }}
                    onPress={handleBackPress}>
                    <MaterialCommunityIcons name="arrow-left" size={20} color={colors.text} />
                </PressableFeedback>
            )}
        </View>
    );
}
