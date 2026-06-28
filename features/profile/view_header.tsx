import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar } from 'heroui-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import { useTheme } from '@/shared/hooks/use_theme';
import type { AuthUser } from '@/shared/types/auth';

interface Props {
    user: AuthUser | null;
    refreshing: boolean;
    tapToLogin: string;
    editHint: string;
    mockBio: string;
    onPress: () => void;
    onLongPress: () => void;
    onRefresh: () => void;
}

export default function ProfileHeader({ user, refreshing, tapToLogin, editHint, mockBio, onPress, onLongPress, onRefresh }: Props) {
    const { colors } = useTheme();
    const bio = user?.bio?.trim();
    const bioText = bio === 'Offline mock profile' ? mockBio : bio || editHint;

    return (
        <View className="px-4 pt-5 pb-2">
            <LinearGradient
                colors={['rgba(255,255,255,0.82)', 'rgba(244,231,255,0.86)', 'rgba(239,246,255,0.92)']}
                style={{ borderRadius: 28, paddingVertical: 18, paddingHorizontal: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)' }}>
                <View className="items-center">
                    <View>
                        <TouchableOpacity activeOpacity={0.8} onPress={onPress} onLongPress={onLongPress} delayLongPress={800}>
                            {user?.avatar ? (
                                <Avatar alt="avatar" style={{ width: 96, height: 96, backgroundColor: 'transparent' }}>
                                    <Avatar.Image source={{ uri: user.avatar }} />
                                </Avatar>
                            ) : (
                                <View className="w-[96px] h-[96px] rounded-full items-center justify-center" style={{ backgroundColor: colors.card }}>
                                    <MaterialCommunityIcons name="account" size={50} color={colors.icon} />
                                </View>
                            )}
                        </TouchableOpacity>
                        <TouchableOpacity
                            className="absolute -top-1 -right-1 w-8 h-8 rounded-full items-center justify-center bg-white border border-white/80 z-3 elevation-3"
                            activeOpacity={0.8} disabled={refreshing} onPress={onRefresh}>
                            <MaterialCommunityIcons name="refresh" size={16} color={refreshing ? colors.textSecondary : colors.primary} />
                        </TouchableOpacity>
                    </View>

                    <View className="mt-4 items-center">
                        <Text className="text-[18px] leading-7 font-extrabold text-foreground">{user?.nickname ?? tapToLogin}</Text>
                        {user?.username ? <Text className="text-xs leading-4 text-muted mt-0.5">@{user.username}</Text> : null}
                    </View>

                    <View className="mt-4 flex-row items-center gap-2 rounded-full bg-white/70 px-3 py-1.5">
                        <MaterialCommunityIcons name="heart" size={13} color={colors.primary} />
                        <Text className="text-[12px] font-semibold" style={{ color: colors.text }}>{bioText}</Text>
                    </View>
                </View>
            </LinearGradient>
        </View>
    );
}
