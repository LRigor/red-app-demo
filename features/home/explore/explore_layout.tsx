import React, { useRef, useCallback } from 'react';
import { useImmer } from 'use-immer';
import {
  View,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import { PressableFeedback } from 'heroui-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLanguage } from '@/shared/hooks/use_language';
import { useTheme } from '@/shared/hooks/use_theme';
import { getSetting, setSetting } from '@/service/db/settings_repo'; // SQLite KV 存储

import ExplorePage from './explore_page';
import RedPacketPage from './red_packet_page';

const SCREEN_WIDTH = Dimensions.get('window').width;
const STORAGE_KEY = 'home_active_tab';
const INDICATOR_WIDTH = 18;

const PAGES = [
  { key: 'explore', Component: ExplorePage },
  { key: 'redpacket', Component: RedPacketPage },
];

export default function ExploreLayout() {
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const { colors } = useTheme();

  const savedIdx = Number(getSetting(STORAGE_KEY)) || 0;
  const scrollRef = useRef<ScrollView>(null);
  const scrollX = useRef(new Animated.Value(savedIdx * SCREEN_WIDTH)).current;
  const [tabPositions, setTabPositions] = useImmer<{ x: number; width: number }[]>([]);

  const tabLabels = [t.home.explore, t.home.redPacket];

  const handleTabPress = (index: number) => {
    scrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
    setSetting(STORAGE_KEY, String(index));
  };

  const handleScrollEnd = useCallback((offsetX: number) => {
    const index = Math.round(offsetX / SCREEN_WIDTH);
    setSetting(STORAGE_KEY, String(index));
  }, []);

  const handleMomentumScrollEnd = useCallback(
    (e: { nativeEvent: { contentOffset: { x: number } } }) => {
      handleScrollEnd(e.nativeEvent.contentOffset.x);
    },
    [handleScrollEnd],
  );

  const onTabLayout = (index: number, x: number, width: number) => {
    setTabPositions((prev) => {
      const next = [...prev];
      next[index] = { x, width };
      return next;
    });
  };

  const allMeasured = tabPositions.length === PAGES.length && tabPositions.every(Boolean);

  const indicatorTranslateX = allMeasured
    ? scrollX.interpolate({
        inputRange: PAGES.map((_, i) => i * SCREEN_WIDTH),
        outputRange: tabPositions.map(
          (pos) => pos.x + (pos.width - INDICATOR_WIDTH) / 2,
        ),
        extrapolate: 'clamp',
      })
    : new Animated.Value(0);

  const activeIndex = Animated.divide(scrollX, SCREEN_WIDTH);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      {/* 顶部 Tab 栏 */}
      <View style={{ alignItems: 'center', paddingVertical: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24 }}>
          {tabLabels.map((label, index) => {
            const opacity = activeIndex.interpolate({
              inputRange: [index - 1, index, index + 1],
              outputRange: [0.5, 1, 0.5],
              extrapolate: 'clamp',
            });
            const scale = activeIndex.interpolate({
              inputRange: [index - 1, index, index + 1],
              outputRange: [0.94, 1, 0.94],
              extrapolate: 'clamp',
            });

            return (
              <View
                key={PAGES[index].key}
                onLayout={(e) => {
                  const layout = e.nativeEvent?.layout;
                  if (layout) onTabLayout(index, layout.x, layout.width);
                }}>
                <PressableFeedback onPress={() => handleTabPress(index)}>
                  <Animated.Text
                    style={{
                      fontSize: 18,
                      fontWeight: '700',
                      color: colors.text,
                      opacity,
                      transform: [{ scale }],
                    }}>
                    {label}
                  </Animated.Text>
                </PressableFeedback>
              </View>
            );
          })}
        </View>
        <Animated.View
          style={{
            width: INDICATOR_WIDTH,
            height: 3,
            borderRadius: 1.5,
            backgroundColor: colors.text,
            marginTop: 4,
            opacity: allMeasured ? 1 : 0,
            transform: [{ translateX: indicatorTranslateX }],
          }}
        />
      </View>

      {/* 滑动内容区 */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentOffset={{ x: savedIdx * SCREEN_WIDTH, y: 0 }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false },
        )}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}>
        {PAGES.map(({ key, Component }) => (
          <View key={key} style={{ width: SCREEN_WIDTH, flex: 1 }}>
            <Component />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
