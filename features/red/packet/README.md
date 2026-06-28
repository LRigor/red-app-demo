# 红包模块 `components/red/packet/`

频道抢红包的完整业务模块：红包卡片渲染、抢包交互、排行榜、红包雨动效、道具次数管理、WS 消息处理。

## 目录结构

```
components/red/packet/
│
│  index.ts                    # 统一对外导出（外部只从这里 import）
│  types.ts                    # 所有类型定义
│  consts.ts                   # 常量（错误码、布局参数）
│  skins.ts                    # 皮肤配置（default / tg，新增皮肤改这里）
│
├─ Controller 层
│  ctrl_packet_card.tsx        # 红包卡片入口：皮肤解析、状态编排、事件分发
│  ctrl_quota_badge.tsx        # 道具次数徽章：SWR 数据 + SVG 图标 + 动效
│
├─ Hook 层
│  use_card_biz.ts             # 抢包核心业务：API 请求、排行榜缓存、弹窗/红包雨状态
│  use_quota.ts                # 道具可用次数 SWR Hook
│
├─ View 层（零副作用，只接收 props 渲染）
│  view_packet_card.tsx        # 卡片外壳：渐变/纯色背景 + 弹窗 + 抢包按钮
│  view_packet_content.tsx     # 卡片主体：标题、剩余、排行榜预览、表情反应、时间
│  view_config_buttons.tsx     # Config 按钮矩阵（外链跳转）
│  view_rank.tsx               # 排行榜：RankRow / RankPreview / RankModal
│  view_grab_popup.tsx         # 抢包结果弹窗
│  view_rain.tsx               # 红包雨 emoji 飘落动效（Reanimated）
│
└─ WS 处理
   ws_handlers.ts              # 纯函数：处理 RedPacketGrabbed / DeleteRedPacket 推送
```

## 分层原则

| 层次 | 命名前缀 | 职责 | 规则 |
|------|----------|------|------|
| Controller | `ctrl_` | 编排状态、调用 Hook、组装 props 传给 View | 可调用 Hook、可持有 state |
| View | `view_` | 纯渲染，接收 props 输出 JSX | 禁止调 API、禁止业务 Hook |
| Hook | `use_` | 封装业务逻辑和副作用 | 返回稳定引用（useMemo/useCallback） |
| WS | `ws_` | 处理 WebSocket 推送消息 | 纯函数，不依赖 React |
| 数据 | 无前缀 | types / consts / skins | 无运行时副作用 |

## 数据流

```
WS 推送 ──> ws_handlers.ts ──> use_channel_messages（频道层）──> messages 数组
                                                                    │
频道 FlashList ──> ChannelMessageItem ──> ctrl_packet_card.tsx (Controller)
                                              │
                                              ├── use_card_biz.ts (抢包/排行/弹窗)
                                              ├── skins.ts (皮肤解析)
                                              │
                                              └──> view_packet_card.tsx (View)
                                                    ├── view_packet_content.tsx
                                                    │    ├── view_rank.tsx
                                                    │    └── view_config_buttons.tsx
                                                    ├── view_grab_popup.tsx
                                                    └── view_rain.tsx
```

## 对外导出（index.ts）

| 导出 | 说明 |
|------|------|
| `RedPacketCard` | 红包卡片组件（列表行使用） |
| `RedPacketQuotaBadge` | 道具次数徽章（底部工具栏使用） |
| `RedPacketRain` | 红包雨动效 |
| `useRedPacketQuota` | 道具次数 Hook |
| `tryHandleRedPacketGrabbed` | WS 抢包推送处理函数 |
| `tryHandleRedPacketDeleted` | WS 删包推送处理函数 |

## 新增皮肤

编辑 `skins.ts`：

1. 定义 `YOUR_OVERRIDES: Partial<RedPacketSkin>`，只写与 default 不同的字段
2. 合并：`const YOUR_SKIN = { ...DEFAULT_SKIN, ...YOUR_OVERRIDES } as RedPacketSkin`
3. 注册到 `SKIN_MAP`

## 关联模块

- **频道层**：`components/channel/channel_room.tsx`（列表容器）、`channel_message_item.tsx`（行分发）、`channel_bottom_bar.tsx`（工具栏）
- **频道 Hook**：`hooks/channel/use_channel_messages.ts`（消息管理，调用本模块 WS handler）
- **API**：`service/api/api_red_packet.ts`（抢包/排行榜接口）
- **类型转导出**：`types/red_packet.ts`（从本模块 types.ts 转导出，兼容旧路径）
