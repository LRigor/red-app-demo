/**
 * 频道消息列表滚动行为（FlashList v2 + startRenderingFromBottom 模式）。
 *
 * FlashList v2 `maintainVisibleContentPosition` 默认启用，prepend 时视口自动稳定。
 * 本 hook 负责：
 * - 新消息到达时，用户在底部附近 → 自动滚到底
 * - 新礼包消息 → 强制滚到底
 * - 列表内容高度增长（如排行榜刷新）且用户在底部附近 → 自动跟随沉底
 * - 「回到底部」按钮显隐 + 手动滚动
 */
import { useIsFocused } from '@react-navigation/native';
import { FlashListRef } from '@shopify/flash-list';
import { useCallback, useEffect, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import { type ChannelMessage, WsMsgType } from '@/shared/types/ws_message';

/** 距底部超过此值时显示「回到最新」按钮 */
const SHOW_BUTTON_THRESHOLD = 300;
/** 距底部小于此值时，新消息自动跟随 */
const AUTO_FOLLOW_THRESHOLD = 200;

export function useScrollToLatest(messages: ChannelMessage[]) {
  const isFocused = useIsFocused();
  const listRef = useRef<FlashListRef<ChannelMessage>>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const showScrollDownRef = useRef(false);
  const isNearBottomRef = useRef(true);
  const latestMsgIdRef = useRef<number | null>(null);
  const contentHeightRef = useRef(0);

  const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const distanceFromBottom = contentSize.height - layoutMeasurement.height - contentOffset.y;

    isNearBottomRef.current = distanceFromBottom < AUTO_FOLLOW_THRESHOLD;

    const scrolledAway = distanceFromBottom > SHOW_BUTTON_THRESHOLD;
    if (showScrollDownRef.current !== scrolledAway) {
      showScrollDownRef.current = scrolledAway;
      setShowScrollDown(scrolledAway);
    }
  }, []);

  const scrollToLatest = useCallback(() => {
    listRef.current?.scrollToEnd({ animated: true });
    showScrollDownRef.current = false;
    setShowScrollDown(false);
  }, []);

  // 列表内容高度变化（排行榜刷新等）时，用户在底部附近则跟随沉底
  const isFocusedRef = useRef(isFocused);
  isFocusedRef.current = isFocused;
  const handleContentSizeChange = useCallback((_w: number, h: number) => {
    const prev = contentHeightRef.current;
    contentHeightRef.current = h;
    if (prev > 0 && h > prev && isNearBottomRef.current && isFocusedRef.current) {
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    }
  }, []);

  // 新消息到达时：礼包强制滚底，普通消息在底部附近才跟随
  const lastMsgId = messages.length > 0 ? messages[messages.length - 1].id : null;
  useEffect(() => {
    if (!isFocused || lastMsgId === null) return;
    const prev = latestMsgIdRef.current;
    latestMsgIdRef.current = lastMsgId;
    if (prev === null || prev === lastMsgId) return;

    const latest = messages[messages.length - 1];
    if (latest?.type === WsMsgType.NewRedPacket) {
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: false }));
      showScrollDownRef.current = false;
      setShowScrollDown(false);
      return;
    }
    if (isNearBottomRef.current) {
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    }
  }, [lastMsgId, isFocused]);

  // 页面恢复焦点时强制沉底（从其他页面返回时 FlashList 可能丢失滚动位置）
  // 连续多帧执行确保列表完成布局后滚动到位，避免出现从上到下的过渡闪烁
  const scrollToBottom = useCallback(() => {
    const snap = () => listRef.current?.scrollToEnd({ animated: false });
    snap();
    requestAnimationFrame(snap);
    requestAnimationFrame(() => requestAnimationFrame(snap));
    showScrollDownRef.current = false;
    setShowScrollDown(false);
    isNearBottomRef.current = true;
  }, []);

  return { listRef, showScrollDown, handleScroll, handleContentSizeChange, scrollToLatest, scrollToBottom };
}
