// ── 控制器（页面级组件） ──
export { default as ChatListLayout } from './ctrl_chat_list';
export { default as ChannelRoom } from './ctrl_channel_room';

// ── 业务 Hook ──
export { useChannelMessages } from './use_channel_messages';
export { useScrollToLatest } from './use_scroll_to_latest';
export { usePresence } from './use_presence';
export { useDialogLastMsg } from './use_dialog_last_msg';
export { useChannelLastMsg } from './use_channel_last_msg';
export { useChannelPresence } from './use_channel_presence';

// ── View 组件 ──
export { default as ChannelHeader } from './view_channel_header';
export { default as ChannelBottomBar } from './view_channel_bottom_bar';
export { default as ChannelEmptyState } from './view_channel_empty';
export { default as ChannelMessageItem } from './view_message_item';
export { default as MessageBubble } from './view_message_bubble';
export { default as ChannelPost } from './view_channel_post';
export { default as ScrollToBottomButton } from './view_scroll_to_bottom';
export { default as DialogRow } from './view_dialog_row';
export { default as ChannelListEmpty } from './view_chat_list_empty';
export { default as ChannelListSkeleton } from './view_chat_list_skeleton';
