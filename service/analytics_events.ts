// Analytics 事件名常量（原生 Firebase 与 Web Firebase 共用单一来源）
// 与 doc/Firebase埋点事件文档.md 对齐，新增事件务必在此登记，禁止散落硬编码字符串

export const AnalyticsEvents = {
  // ── 生命周期 ──
  APP_OPEN: 'app_open',               // APP 启动
  PAGE_VIEW: 'page_view',             // 页面浏览（路由变化时触发）

  // ── 用户账号 ──
  LOGIN: 'login',                      // 登录成功
  REGISTER: 'register',                // 首次注册（设备首次登录）

  // ── 礼包 ──
  RED_PACKET_SEND: 'red_packet_send',  // 发礼包
  RED_PACKET_GRAB: 'red_packet_grab',  // 抢礼包成功
  RED_PACKET_VIEW: 'red_packet_view',  // 礼包卡片展示

  // ── 频道 ──
  CHANNEL_ENTER: 'channel_enter',      // 进入礼包频道

  // ── 游戏平台 ──
  GAME_BIND: 'game_bind',              // 绑定游戏账号成功
  GAME_UNBIND: 'game_unbind',          // 解绑游戏账号成功

  // ── 活动 ──
  CLAIM_REWARD: 'claim_reward',        // 领取活动奖励
  RECHARGE_CLICK: 'recharge_click',    // 点击充值（跳转外链）
  CTA_CLICK: 'cta_click',              // 活动页 CTA 按钮点击（带活动 id、按钮位置）
  ACTIVITY_JOIN: 'activity_join',      // 参与活动（带活动 id）

  // ── 推送 ──
  PUSH_RECEIVED: 'push_received',      // 收到推送
  PUSH_OPENED: 'push_opened',         // 点击推送打开 APP
} as const;
