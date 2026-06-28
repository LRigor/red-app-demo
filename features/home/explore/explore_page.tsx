import React, { useRef } from 'react';
import { useImmer } from 'use-immer';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Animated, Dimensions, Image, ScrollView, Text, View } from 'react-native';
import { PressableFeedback } from 'heroui-native';

import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';

const INDICATOR_WIDTH = 18;
const COLUMN_GAP = 8;
const PADDING_H = 12;
const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = (SCREEN_WIDTH - PADDING_H * 2 - COLUMN_GAP) / 2;

const MOCK_NODES = [
  { id: 'all' },
  { id: 'redpacket' },
  { id: 'activity' },
  { id: 'game' },
  { id: 'dan777' },
  { id: 'suhu' },
];

const MOCK_ITEMS = [
  {
    id: '1',
    image: 'https://picsum.photos/seed/dan1/400/360',
    coverHeight: 180,
    title: 'dan777 每日礼包来袭！最高 5000',
    author: 'dan777 官方',
    authorImg: 'https://i.pravatar.cc/60?img=1',
    likes: 1283,
    node: 'dan777',
    type: 'redpacket',
  },
  {
    id: '2',
    image: 'https://picsum.photos/seed/suhu2/400/440',
    coverHeight: 220,
    title: 'suhu 新人注册即送 10 次抢礼包机会',
    author: 'suhu 官方',
    authorImg: 'https://i.pravatar.cc/60?img=2',
    likes: 876,
    node: 'suhu',
    type: 'redpacket',
  },
  {
    id: '3',
    image: 'https://picsum.photos/seed/award3/400/320',
    coverHeight: 160,
    title: '周末大奖赛！奖池翻倍，手气王独享 10000',
    author: 'dan777 运营',
    authorImg: 'https://i.pravatar.cc/60?img=3',
    likes: 432,
    node: 'dan777',
    type: 'activity',
  },
  {
    id: '4',
    image: 'https://picsum.photos/seed/game4/400/400',
    coverHeight: 200,
    title: '最新上线热门游戏推荐，首充有礼',
    author: 'suhu 游戏',
    authorImg: 'https://i.pravatar.cc/60?img=4',
    likes: 654,
    node: 'suhu',
    type: 'game',
  },
  {
    id: '5',
    image: 'https://picsum.photos/seed/red5/400/380',
    coverHeight: 190,
    title: '礼包攻略：如何提高抢礼包成功率？',
    author: '礼包达人',
    authorImg: 'https://i.pravatar.cc/60?img=5',
    likes: 2100,
    node: 'redpacket',
    type: 'redpacket',
  },
  {
    id: '6',
    image: 'https://picsum.photos/seed/sign6/400/340',
    coverHeight: 170,
    title: '本周活动预告：连续签到 7 天送限定礼包',
    author: 'dan777 运营',
    authorImg: 'https://i.pravatar.cc/60?img=6',
    likes: 980,
    node: 'dan777',
    type: 'activity',
  },
];

export default function ExplorePage() {
  const { t } = useLanguage();
  const { colors } = useTheme();

  const [activeNode, setActiveNode] = useImmer('all');

  const indicatorX = useRef(new Animated.Value(0)).current;
  const tabLayouts = useRef<Record<string, { x: number; width: number }>>({});

  const nodeLabels: Record<string, string> = {
    all: t.explore.hot,
    redpacket: t.home.redPacket,
    activity: '活动',
    game: '游戏',
    dan777: 'dan777',
    suhu: 'suhu',
  };

  const filteredItems =
    activeNode === 'all'
      ? MOCK_ITEMS
      : MOCK_ITEMS.filter((c) => c.node === activeNode || c.type === activeNode);

  const leftCol: typeof MOCK_ITEMS = [];
  const rightCol: typeof MOCK_ITEMS = [];
  let leftH = 0;
  let rightH = 0;
  for (const item of filteredItems) {
    if (leftH <= rightH) {
      leftCol.push(item);
      leftH += item.coverHeight + 80;
    } else {
      rightCol.push(item);
      rightH += item.coverHeight + 80;
    }
  }

  const handleTabPress = (nodeId: string) => {
    setActiveNode(nodeId);
    const layout = tabLayouts.current[nodeId];
    if (layout) {
      Animated.spring(indicatorX, {
        toValue: layout.x + (layout.width - INDICATOR_WIDTH) / 2,
        useNativeDriver: true,
        tension: 300,
        friction: 20,
      }).start();
    }
  };

  const onTabLayout = (nodeId: string, x: number, width: number) => {
    tabLayouts.current[nodeId] = { x, width };
    if (nodeId === activeNode) {
      indicatorX.setValue(x + (width - INDICATOR_WIDTH) / 2);
    }
  };

  const nodeTagLabel = (nodeId: string) => {
    if (nodeId === 'all') return t.explore.hot;
    return nodeLabels[nodeId] ?? nodeId;
  };

  const renderCard = (item: typeof MOCK_ITEMS[0]) => (
    <PressableFeedback
      key={item.id}
      style={{ borderRadius: 12, overflow: 'hidden', marginBottom: 8, backgroundColor: colors.card, width: CARD_WIDTH }}>
      <View>
        <Image
          source={{ uri: item.image }}
          style={{ width: '100%', height: item.coverHeight, borderTopLeftRadius: 12, borderTopRightRadius: 12 }}
          resizeMode="cover"
          fadeDuration={0}
        />
        <View style={{ position: 'absolute', bottom: 6, left: 6, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <Text style={{ fontSize: 11, lineHeight: 16, color: '#FFFFFF' }}>{nodeTagLabel(item.node)}</Text>
        </View>
      </View>
      <View style={{ padding: 10 }}>
        <Text style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.text }} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
            <Image source={{ uri: item.authorImg }} style={{ width: 20, height: 20, borderRadius: 9999 }} fadeDuration={0} />
            <Text style={{ fontSize: 11, lineHeight: 16, marginLeft: 6, flex: 1, color: colors.textSecondary }} numberOfLines={1}>
              {item.author}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <MaterialCommunityIcons name="heart-outline" size={12} color={colors.textSecondary} />
            <Text style={{ fontSize: 11, lineHeight: 16, color: colors.textSecondary }}>
              {item.likes >= 10000 ? (item.likes / 10000).toFixed(1) + '万' : item.likes}
            </Text>
          </View>
        </View>
      </View>
    </PressableFeedback>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* 节点标签栏 */}
      <View style={{ borderBottomWidth: 0.5, borderBottomColor: colors.border }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 10, gap: 20 }}>
          {MOCK_NODES.map((node) => {
            const isActive = activeNode === node.id;
            return (
              <View
                key={node.id}
                onLayout={(e) => {
                  const layout = e?.nativeEvent?.layout;
                  if (layout) onTabLayout(node.id, layout.x, layout.width);
                }}>
                <PressableFeedback onPress={() => handleTabPress(node.id)}>
                  <Text style={isActive
                    ? { fontSize: 14, lineHeight: 20, fontWeight: '700', color: colors.text }
                    : { fontSize: 14, lineHeight: 20, color: colors.textSecondary }
                  }>
                    {nodeLabels[node.id]}
                  </Text>
                </PressableFeedback>
              </View>
            );
          })}
          <Animated.View
            style={{
              position: 'absolute',
              bottom: 4,
              width: INDICATOR_WIDTH,
              height: 3,
              borderRadius: 1.5,
              backgroundColor: colors.primary,
              transform: [{ translateX: indicatorX }],
            }}
          />
        </ScrollView>
      </View>

      {/* 双列瀑布流 */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexDirection: 'row', paddingHorizontal: PADDING_H, paddingTop: 8, gap: COLUMN_GAP }}>
        <View style={{ width: CARD_WIDTH, gap: COLUMN_GAP }}>
          {leftCol.map(renderCard)}
        </View>
        <View style={{ width: CARD_WIDTH, gap: COLUMN_GAP }}>
          {rightCol.map(renderCard)}
        </View>
      </ScrollView>
    </View>
  );
}
