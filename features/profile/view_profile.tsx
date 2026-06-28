import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // Material 图标库
import { Avatar, Separator, Skeleton } from 'heroui-native'; // HeroUI Native 组件
import React, { useRef } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // 获取安全区距离

import { ProfileStackBackButton } from '@/features/profile/profile_stack_back_button';
import ActionButton from '@/features/profile/view_action_button'; // 圆角操作按钮
import { InfoRow, InfoRowAction, InfoRowTappable } from '@/features/profile/view_info_row'; // 信息行组件
import PlatformTab from '@/features/profile/view_platform_tab'; // 平台 Tab 组件
import { openBindEmail, openProfileEdit, openProfileEmail, openProfilePassword, openProfileUsername } from '@/shared/consts/navigation'; // 路由跳转
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { useTheme } from '@/shared/hooks/use_theme'; // 主题
import type { ProfileViewState } from '@/features/profile/types';
import { formatPhone } from '@/shared/utility/xphone';

export default function ProfileViewSkinDefault({
    user, isLoading, platforms, activePlatformIdx, setActivePlatformIdx,
    loadingPlatforms, boundPlatforms, activePlatform,
    copyValue, handleGoBack,
}: ProfileViewState) {
    const insets = useSafeAreaInsets();
    const { t } = useLanguage();
    const { colors } = useTheme();
    const pt = t.profile;
    const platformScrollRef = useRef<ScrollView>(null);
    const bio = user?.bio?.trim();
    const bioText = bio === 'Offline mock profile' ? pt.mockBio : bio;

    return (
        <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
            {/* 顶部导航栏 */}
            <View className="flex-row items-center px-2 h-11">
                <ProfileStackBackButton />
                <View className="flex-1" />
                <TouchableOpacity activeOpacity={0.7} onPress={openProfileEdit} className="w-10 h-10 items-center justify-center">
                    <MaterialCommunityIcons name="pencil-outline" size={22} color={colors.text} />
                </TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1 }} contentContainerClassName="pb-24 flex-grow" showsVerticalScrollIndicator>
                {/* 头像 + 昵称 + 状态 */}
                <View className="items-center pt-6 pb-4">
                    <Skeleton isLoading={isLoading} className="w-[110px] h-[110px] rounded-full">
                        {user?.avatar ? (
                            <Avatar alt="avatar" style={{ width: 110, height: 110, backgroundColor: 'transparent' }}>
                                <Avatar.Image source={{ uri: user.avatar }} />
                            </Avatar>
                        ) : (
                            <View className="w-[110px] h-[110px] rounded-full items-center justify-center" style={{ backgroundColor: colors.card }}>
                                <MaterialCommunityIcons name="account" size={56} color={colors.icon} />
                            </View>
                        )}
                    </Skeleton>
                    <Skeleton isLoading={isLoading} className="mt-3 w-24 h-6 rounded-lg">
                        <Text className="mt-3 text-xl font-bold text-foreground">{user?.nickname ?? pt.tapToLogin}</Text>
                    </Skeleton>
                    {user?.username ? <Text className="mt-0.5 text-sm text-muted">@{user.username}</Text> : null}
                    {!isLoading && <Text className="mt-0.5 text-sm text-primary">{pt.online}</Text>}
                </View>

                {/* 操作按钮行 */}
                <View className="flex-row justify-center gap-3 px-6 mb-4">
                    <ActionButton icon="pencil-outline" label={pt.editInfo} onPress={openProfileEdit} />
                    <ActionButton icon="cog-outline" label={pt.settingsBtn} onPress={handleGoBack} />
                </View>

                {/* 用户基本信息卡片 */}
                <View className="px-4 mt-2">
                    <View className="bg-card rounded-xl overflow-hidden">
                        {isLoading ? (
                            <>
                                {[0, 1, 2, 3].map((i) => (
                                    <React.Fragment key={i}>
                                        {i > 0 && <Separator className="ml-14 mr-4" />}
                                        <View className="flex-row items-center px-4 py-3">
                                            <Skeleton isLoading className="w-5 h-5 rounded-full mr-3.5" />
                                            <View className="flex-1">
                                                <Skeleton isLoading className="w-32 h-4 rounded-md" />
                                                <Skeleton isLoading className="w-16 h-3 rounded-md mt-1" />
                                            </View>
                                        </View>
                                    </React.Fragment>
                                ))}
                            </>
                        ) : (
                            <>
                                {/* ID */}
                                <InfoRow icon="pound" value={String(user?.id ?? '')} label={pt.idLabel} copyable onCopy={copyValue} />
                                <Separator className="ml-14 mr-4" />

                                {/* 用户名 */}
                                {user?.username ? (
                                    <InfoRowTappable icon="at" value={user.username} label={pt.usernameLabel} copyable onCopy={copyValue} onPress={openProfileUsername} />
                                ) : (
                                    <InfoRowAction icon="at" label={pt.usernameLabel} actionText={pt.goSet} onAction={openProfileUsername} />
                                )}
                                <Separator className="ml-14 mr-4" />

                                {/* 密码（有用户名但未设置密码时才显示） */}
                                {user?.username && !user?.hasPassword ? (
                                    <>
                                        <InfoRowAction icon="lock-outline" label={pt.passwordLabel} actionText={pt.goSet} onAction={openProfilePassword} />
                                        <Separator className="ml-14 mr-4" />
                                    </>
                                ) : null}

                                {/* 昵称 */}
                                {user?.nickname ? (
                                    <InfoRowTappable icon="account-outline" value={user.nickname} label={pt.nicknameLabel} copyable onCopy={copyValue} onPress={openProfileEdit} />
                                ) : (
                                    <InfoRowAction icon="account-outline" label={pt.nicknameLabel} actionText={pt.goSet} onAction={openProfileEdit} />
                                )}
                                <Separator className="ml-14 mr-4" />

                                {/* 邮箱 */}
                                {user?.email ? (
                                    <InfoRowTappable icon="email-outline" value={user.email} label={pt.emailLabel} copyable onCopy={copyValue} onPress={openProfileEmail} />
                                ) : (
                                    <InfoRowAction icon="email-outline" label={pt.emailLabel} actionText={pt.goSet} onAction={openBindEmail} />
                                )}
                            </>
                        )}
                    </View>
                </View>

                {/* Bio 区域 */}
                {bioText ? (
                    <View className="px-4 mt-4">
                        <View className="bg-card rounded-xl overflow-hidden px-4 py-3">
                            <Text className="text-sm leading-5 text-foreground">{bioText}</Text>
                        </View>
                    </View>
                ) : null}

                {/* 游戏平台区域 */}
                {loadingPlatforms ? (
                    <View className="mt-4">
                        <View className="px-4 gap-2 pb-2 flex-row">
                            {[0, 1].map((i) => (
                                <Skeleton key={i} isLoading className="w-28 h-9 rounded-full" />
                            ))}
                        </View>
                        <View className="px-4 mt-2">
                            <View className="bg-card rounded-xl overflow-hidden">
                                {[0, 1, 2].map((i) => (
                                    <React.Fragment key={i}>
                                        {i > 0 && <Separator className="ml-14 mr-4" />}
                                        <View className="flex-row items-center px-4 py-3">
                                            <Skeleton isLoading className="w-5 h-5 rounded-full mr-3.5" />
                                            <View className="flex-1">
                                                <Skeleton isLoading className="w-32 h-4 rounded-md" />
                                                <Skeleton isLoading className="w-16 h-3 rounded-md mt-1" />
                                            </View>
                                        </View>
                                    </React.Fragment>
                                ))}
                            </View>
                        </View>
                    </View>
                ) : boundPlatforms.length > 0 ? (
                    <View className="mt-4">
                        {/* 平台 Tab 横向滑动 */}
                        <ScrollView ref={platformScrollRef} horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="px-4 gap-2 pb-2">
                            {boundPlatforms.map((p, idx) => (
                                <PlatformTab key={p.platform.id} name={p.platform.name} icon={p.platform.icon} active={idx === activePlatformIdx} onPress={() => setActivePlatformIdx(idx)} />
                            ))}
                        </ScrollView>

                        {/* 当前选中平台的详情卡片 */}
                        {activePlatform?.gameInfo ? (
                            <View className="px-4 mt-2">
                                <View className="bg-card rounded-xl overflow-hidden">
                                    {[
                                        { icon: 'card-account-details-outline' as const, label: t.gamePlatform.gameUid, value: String(activePlatform.gameInfo.gameUid), copyable: true },
                                        { icon: 'phone-outline' as const, label: t.gamePlatform.phone, value: formatPhone(activePlatform.gameInfo.phone), copyable: true },
                                    ].map((row, i) => (
                                        <React.Fragment key={row.label}>
                                            {i > 0 && <Separator className="ml-14 mr-4" />}
                                            <InfoRow icon={row.icon} value={row.value} label={row.label} copyable={row.copyable} onCopy={copyValue} />
                                        </React.Fragment>
                                    ))}
                                </View>
                            </View>
                        ) : activePlatform ? (
                            <View className="px-4 mt-2">
                                <View className="bg-card rounded-xl overflow-hidden">
                                    {[0, 1, 2, 3, 4].map((i) => (
                                        <React.Fragment key={i}>
                                            {i > 0 && <Separator className="ml-14 mr-4" />}
                                            <View className="flex-row items-center px-4 py-3">
                                                <Skeleton isLoading className="w-5 h-5 rounded-full mr-3.5" />
                                                <View className="flex-1">
                                                    <Skeleton isLoading className="w-32 h-4 rounded-md" />
                                                    <Skeleton isLoading className="w-16 h-3 rounded-md mt-1" />
                                                </View>
                                            </View>
                                        </React.Fragment>
                                    ))}
                                </View>
                            </View>
                        ) : null}
                    </View>
                ) : platforms.length > 0 ? (
                    <View className="px-4 mt-4">
                        <View className="bg-card rounded-xl overflow-hidden px-4 py-3.5">
                            <Text className="text-[15px] leading-5 text-foreground">{pt.gamePlatforms}</Text>
                            <Text className="mt-1 text-xs text-muted">{pt.goBind}</Text>
                        </View>
                    </View>
                ) : null}
            </ScrollView>
        </View>
    );
}
