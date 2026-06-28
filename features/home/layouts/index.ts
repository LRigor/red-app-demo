import React from 'react';
import { HomeLayoutType } from '@/shared/styles/home_layout';

import ExploreLayout from '@/features/home/explore/explore_layout';
import ChatListLayout from '@/features/channel/ctrl_chat_list';

/**
 * 布局注册表
 *
 * 新增布局时在此添加映射即可，index.tsx 无需修改。
 */
export const HOME_LAYOUT_MAP: Record<HomeLayoutType, React.ComponentType<any>> = {
  [HomeLayoutType.Explore]: ExploreLayout,
  [HomeLayoutType.ChatList]: ChatListLayout,
};
