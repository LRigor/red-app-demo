# 频道聊天模块 (`components/channel/`)

频道聊天的完整业务模块，涵盖 **首页会话列表** 和 **频道房间** 两大场景。
命名遵循 `red/packet` 模式：`ctrl_`（控制器）、`use_`（Hook）、`view_`（纯渲染）。

## 文件结构

```
components/channel/
├── index.ts                      # barrel exports
│
│ ── ctrl 控制器（组装数据 + 事件，页面级入口） ──
├── ctrl_chat_list.tsx            # 首页会话列表（SWR 拉 dialog + WS 实时更新）
├── ctrl_channel_room.tsx         # 频道房间（FlashList 消息列表 + 滚动 + 底栏）
│
│ ── use 业务 Hook ──
├── use_channel_messages.ts       # 消息管理：HTTP 历史分页 + WS 推送合并
├── use_scroll_to_latest.ts       # 滚动行为：新消息跟随、红包强制沉底
├── use_presence.ts               # 单频道在线人数（房间内用）
├── use_dialog_last_msg.ts        # 会话列表：WS 实时最后消息
├── use_channel_last_msg.ts       # 游戏频道：WS 实时最后消息
├── use_channel_presence.ts       # 全频道在线人数（列表侧，节流批量更新）
│
│ ── view 纯渲染（零 Hook / 零副作用） ──
├── view_dialog_row.tsx           # 会话行（头像 + 名称 + 预览 + 时间 + 在线数）
├── view_channel_row.tsx          # 频道行（备用，与 dialog_row 结构类似）
├── view_game_channel_section.tsx  # 游戏频道区域（列表头部）
├── view_chat_list_empty.tsx      # 列表空态 / 错误 + 重试
├── view_chat_list_skeleton.tsx   # 列表加载骨架屏
├── view_filter_chip.tsx          # 筛选标签（Chip 按压动效）
├── view_message_item.tsx         # 消息行分发：红包 → RedPacketCard / 聊天 → 气泡
├── view_message_bubble.tsx       # 普通聊天气泡
├── view_channel_post.tsx         # 帖子型消息（含表情反应）
├── view_channel_header.tsx       # 频道顶栏（返回 + 频道信息 + 在线数）
├── view_channel_bottom_bar.tsx   # 频道底栏（通知开关 + 发红包入口）
├── view_channel_empty.tsx        # 房间无消息空态
├── view_scroll_to_bottom.tsx     # 「回到最新」浮动按钮
│
├── dev_message_panel.tsx         # 调试面板（仅开发环境）
```

## 数据流

```
                    ┌─────────────┐
                    │  Centrifugo  │  (WebSocket)
                    └──────┬──────┘
                           │ publish
              ┌────────────┼────────────┐
              ▼            ▼            ▼
    use_dialog_last_msg  use_channel_messages  use_channel_presence
    (首页: 最后消息)     (房间: 消息列表)       (首页: 在线人数)
              │            │            │
              ▼            ▼            ▼
    ctrl_chat_list     ctrl_channel_room
    (FlashList)        (FlashList)
              │            │
              ▼            ▼
    view_dialog_row    view_message_item
                       ├── RedPacketCard (→ red/packet)
                       ├── view_channel_post
                       └── view_message_bubble
```

## 关键设计

### useFocusEffect 替代 useEffect + isFocused

首页 Hook（`use_dialog_last_msg`、`use_channel_last_msg`、`use_channel_presence`）使用
`useFocusEffect` 管理 WS handler 生命周期，确保 `freezeOnBlur: true` 不会阻止
blur 时的 handler 清除。避免进入频道房间后首页 handler 仍活跃导致无谓的 setState。

### 列表渲染节流

`ctrl_chat_list` 的 FlashList 使用 **节流版本号** 作为 `extraData`（1.5s 窗口），
配合 `renderItem` 内 ref 读取最新数据。WS 消息高频到达时列表行不会逐条重渲染。

### Presence 批量合并

`use_channel_presence` 将 join/leave 增量写入 ref 缓冲区，每 2 秒 flush 一次
setState，避免高频 Presence 事件导致整棵组件树不断重渲染。

## 外部依赖

| 依赖 | 用途 |
|------|------|
| `@/service/centrifugo` | Centrifugo 客户端（订阅 / 发布 / Presence） |
| `@/hooks/ws/ws_store` | 全局 WS 状态（连接态 / 频道列表） |
| `@/hooks/ws` | 业务层 WS 订阅（`useWs` / `usePersonalWs`） |
| `@/service/api/api_channel` | 频道 HTTP API（消息分页 / 订阅列表 / 表情反应） |
| `@/service/api/api_dialog` | 会话列表 HTTP API |
| `@/components/red/packet` | 红包卡片（`RedPacketCard` / `ws_handlers`） |
| `@/types/channel` | 频道 DTO / 消息类型 |
| `@/types/ws_message` | WS 消息解析 / 枚举 |
| `@/consts/channel_room` | FlashList 配置常量 |
