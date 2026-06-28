# 红包应用 Demo

这是一个基于 React + esbuild 的前端演示项目，用于展示红包、频道列表、游戏入口和管理面板等页面效果。

## 项目说明

- 仅使用本地 mock 数据
- 不接入真实后端、登录、支付或管理接口
- 主要用于产品展示和页面演示
- 目录结构独立于正式业务逻辑

## 主要功能

- 频道列表
  - 左侧展示多个频道
  - 点击频道进入详情页

- 红包页面
  - 展示不同皮肤的红包卡片
  - 支持领取红包并更新钱包余额
  - 支持重复领取拦截
  - 支持通过管理面板模拟发送红包

- 游戏页面
  - 展示游戏卡片预览
  - 未开放功能会提示前往正式版

- 管理页面
  - 可选择目标频道
  - 可模拟发送红包到指定频道

## 技术栈

- React 19
- TypeScript
- esbuild
- framer-motion
- canvas-confetti
- lucide-react

## 运行方式

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建

```bash
npm run build
```

### 类型检查

```bash
npm run typecheck
```

## 目录结构

```text
red-app-demo/
├─ public/            静态资源
├─ src/               页面、数据和样式
├─ dist/              构建产物
├─ index.html         入口页面
├─ package.json       项目脚本与依赖
└─ tsconfig.json      TypeScript 配置
```

## 说明

- `src/App.tsx`：主应用页面与路由式切换
- `src/mock.ts`：频道、红包、用户等本地数据
- `src/styles.css`：整体视觉样式
- `public/`：红包和游戏相关图片资源

## 备注

这个项目的定位是演示版，适合在客户展示或内部评审时使用。后续如果需要接入正式业务逻辑，可以在保留当前 UI 的基础上再逐步拆分数据层和接口层。
