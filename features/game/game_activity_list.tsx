import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React from 'react';
import { ImageBackground, Text, View } from 'react-native';
import { Avatar, PressableFeedback } from 'heroui-native';

import { openActivity } from '@/shared/consts/navigation';
import type { Translations } from '@/shared/consts/i18n';
import { useTheme } from '@/shared/hooks/use_theme';
import type { GameActivity } from '@/shared/types/game';

interface Props {
  activities: GameActivity[];
  gt: Translations['gamePlatform'];
}

function openGameActivity(activity: GameActivity) {
  openActivity(activity.id, activity.ns);
}

function formatCount(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}w`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

/** 嵌在 ScrollView 内：直接 map，不用 FlashList（无法虚拟化反而增加测量开销） */
export default function GameActivityList({ activities, gt }: Props) {
  const { colors } = useTheme();

  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
      {activities.length > 0 ? (
        activities.map((activity) => (
          <ActivityRow key={activity.id} activity={activity} colors={colors} gt={gt} />
        ))
      ) : (
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 16,
            padding: 24,
            alignItems: 'center',
          }}>
          <MaterialCommunityIcons name="calendar-blank-outline" size={36} color={colors.textSecondary} />
          <Text style={{ fontSize: 14, lineHeight: 20, marginTop: 8, color: colors.textSecondary }}>
            {gt.noActivity}
          </Text>
        </View>
      )}
    </View>
  );
}

function ActivityCardContent({
  activity,
  colors,
  gt,
  coverMode = false,
}: {
  activity: GameActivity;
  colors: ReturnType<typeof useTheme>['colors'];
  gt: Translations['gamePlatform'];
  coverMode?: boolean;
}) {
  const textColor = coverMode ? '#FFFFFF' : colors.text;
  const subTextColor = coverMode ? 'rgba(255,255,255,0.6)' : colors.textSecondary;

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {activity.icon ? (
          <Avatar alt={activity.name} style={{ width: 44, height: 44, marginRight: 12, backgroundColor: 'transparent' }}>
            <Avatar.Image source={{ uri: activity.icon }} />
          </Avatar>
        ) : (
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: coverMode ? 'rgba(255,255,255,0.15)' : colors.primary + '15',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 12,
            }}>
            <MaterialCommunityIcons name="gift-outline" size={24} color={coverMode ? '#FFFFFF' : colors.primary} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, lineHeight: 24, fontWeight: '700', color: textColor }} numberOfLines={1}>
            {activity.name}
          </Text>
          {activity.description ? (
            <Text numberOfLines={1} style={{ fontSize: 12, lineHeight: 16, color: subTextColor, marginTop: 2 }}>
              {activity.description}
            </Text>
          ) : null}
        </View>
        <MaterialCommunityIcons name="chevron-right" size={22} color={subTextColor} />
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginTop: 12,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: coverMode ? 'rgba(255,255,255,0.1)' : colors.border,
        }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 16 }}>
          <MaterialCommunityIcons name="account-group-outline" size={14} color={subTextColor} />
          <Text style={{ color: subTextColor, fontSize: 12, marginLeft: 4 }}>
            {gt.participants} {formatCount(activity.participantCount)}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 16 }}>
          <MaterialCommunityIcons name="fire" size={14} color="#F59E0B" />
          <Text style={{ color: subTextColor, fontSize: 12, marginLeft: 4 }}>
            {gt.totalClaims} {formatCount(activity.totalClaimCount)}
          </Text>
        </View>
        {(activity.startAt || activity.endAt) && (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 'auto' }}>
            <MaterialCommunityIcons name="clock-outline" size={13} color={subTextColor} />
            <Text style={{ color: subTextColor, fontSize: 11, marginLeft: 4 }}>
              {activity.startAt?.slice(0, 10)} ~ {activity.endAt?.slice(0, 10)}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

/** 封面卡片用半透明遮罩替代 LinearGradient，降低 GPU 合成成本 */
const ActivityRow = React.memo(function ActivityRow({
  activity,
  colors,
  gt,
}: {
  activity: GameActivity;
  colors: ReturnType<typeof useTheme>['colors'];
  gt: Translations['gamePlatform'];
}) {
  return (
    <PressableFeedback onPress={() => openGameActivity(activity)} style={{ marginBottom: 14 }}>
      {activity.cover ? (
        <ImageBackground
          source={{ uri: activity.cover }}
          imageStyle={{ borderRadius: 16 }}
          style={{ borderRadius: 16, overflow: 'hidden' }}>
          <View
            style={{
              borderRadius: 16,
              minHeight: 170,
              justifyContent: 'space-between',
              backgroundColor: 'rgba(0,0,0,0.48)',
            }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 12,
                paddingTop: 8,
              }}>
              <View
                style={{
                  backgroundColor: 'rgba(0,0,0,0.45)',
                  borderRadius: 8,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                }}>
                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>#{activity.no}</Text>
              </View>
              <View
                style={{
                  backgroundColor: colors.primary + '30',
                  borderRadius: 10,
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                }}>
                <Text style={{ color: colors.primary, fontSize: 9, fontWeight: '600' }}>{gt.activityLive}</Text>
              </View>
            </View>
            <View style={{ padding: 16 }}>
              <ActivityCardContent activity={activity} colors={colors} gt={gt} coverMode />
            </View>
          </View>
        </ImageBackground>
      ) : (
        <View style={{ borderRadius: 16, backgroundColor: colors.card }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              paddingTop: 8,
            }}>
            <View
              style={{
                backgroundColor: colors.primary + '10',
                borderRadius: 8,
                paddingHorizontal: 8,
                paddingVertical: 3,
              }}>
              <Text style={{ color: colors.textSecondary, fontSize: 11, fontWeight: '700' }}>#{activity.no}</Text>
            </View>
            <View
              style={{
                backgroundColor: colors.primary + '15',
                borderRadius: 10,
                paddingHorizontal: 6,
                paddingVertical: 2,
              }}>
              <Text style={{ color: colors.primary, fontSize: 9, fontWeight: '600' }}>{gt.activityLive}</Text>
            </View>
          </View>
          <View style={{ padding: 16, paddingTop: 10 }}>
            <ActivityCardContent activity={activity} colors={colors} gt={gt} />
          </View>
        </View>
      )}
    </PressableFeedback>
  );
});
