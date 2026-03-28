# PRD：如果世界只有猫 — Cat Art Detective

> **文档版本**：v1.0
> **产品类型**：Web App（后封装 iOS App）
> **核心玩法**：中世纪猫画博物馆 × 鉴真找不同 × 两关制极端难度
> **目标用户**：18-35岁女性为主，休闲游戏玩家，猫文化爱好者
> **商业模式**：IAA（激励视频广告） + 社交裂变
> **日期**：2026-03-28

---

## 目录

1. [产品概述](#1-产品概述)
2. [技术选型与架构](#2-技术选型与架构)
3. [前端设计规范](#3-前端设计规范)
4. [交互设计规范](#4-交互设计规范)
5. [后端设计与数据模型](#5-后端设计与数据模型)
6. [核心功能与页面详述](#6-核心功能与页面详述)
7. [关卡数据结构与配置](#7-关卡数据结构与配置)
8. [AI 技术模块](#8-ai-技术模块)
9. [用户使用旅程图](#9-用户使用旅程图)
10. [MVP 范围与迭代路线图](#10-mvp-范围与迭代路线图)
11. [性能与兼容性要求](#11-性能与兼容性要求)
12. [埋点与数据分析](#12-埋点与数据分析)
13. [风险与依赖](#13-风险与依赖)

---

## 1. 产品概述

### 1.1 一句话描述

玩家在一座中世纪猫画博物馆中扮演鉴定师，对比真品与展品，找出赝品中的破绽。识别成功后，假画中的猫会跳出画框逃跑。第一关极简，第二关极难——"你能看出这只猫是假的吗？"

### 1.2 核心游戏循环

```
进入博物馆 → 选择展厅（场景） → 观察画作
    → 判断真/假 → 找出差异点
        → 正确：猫从画中逃跑（奖励动画）→ 下一幅画
        → 错误：扣除生命值 → 重试或游戏结束
    → 通关/失败 → 社交分享 → 再来一次
```

### 1.3 两关制设计核心

| 维度 | 第一关「新手鉴定师」 | 第二关「首席鉴定师」 |
|------|-------------------|-------------------|
| 场景数 | 12个（全部开放） | 12个（全部开放，但内容完全不同） |
| 目标通关率 | **95%+** | **0.1%-1%** |
| 每幅画差异数 | 3-5个，明显 | 1-2个，极隐蔽 |
| 时间限制 | 60秒/幅，总计宽裕 | 15秒/幅，总计极紧 |
| 生命值 | 5次容错 | 1次容错 |
| 干扰机制 | 无 | 灯光闪烁、画面微晃、猫经过遮挡 |
| 核心体验 | "哈哈这也太明显了" | "到底哪里不一样啊！！" |

### 1.4 关键指标目标（MVP阶段）

| 指标 | 目标值 |
|------|-------|
| 次日留存率 | ≥ 30% |
| 单次游玩时长 | ≥ 8分钟 |
| 社交分享率 | ≥ 15%（第二关失败后） |
| 激励视频观看率 | ≥ 40% |
| 第二关通关率 | 0.1%-1%（可通过后台动态调整） |

---

## 2. 技术选型与架构

### 2.1 技术选型决策

**核心约束**：Web App 先行开发 → 后封装为 iOS App

| 层级 | 技术选择 | 选择理由 |
|------|---------|---------|
| **前端框架** | **Next.js 14+ (App Router)** | SSR/SSG 支持SEO分享页、React 生态成熟、Vercel 一键部署 |
| **游戏渲染** | **PixiJS 8** | 轻量级 2D WebGL 渲染引擎，适合精灵动画和图片处理，性能远优于 DOM 操作 |
| **动画库** | **Framer Motion** + **PixiJS Spine** | UI 过渡用 Framer Motion，猫逃跑等游戏动画用 PixiJS 内置或 Spine |
| **状态管理** | **Zustand** | 轻量，适合游戏状态（关卡进度、生命值、计时器） |
| **样式方案** | **Tailwind CSS 4** | 原子化 CSS，开发效率高，容易保持设计一致性 |
| **iOS 封装** | **Capacitor (Ionic)** | 将 Web App 封装为原生 iOS App，保留 Web 技术栈，支持原生插件（如 Haptic Feedback） |
| **后端** | **Supabase** | PostgreSQL + Auth + Realtime + Storage 一站式，免运维，适合小团队 |
| **部署** | **Vercel**（Web）+ **Supabase Cloud**（后端） | 全球 CDN、自动扩缩容 |
| **音频** | **Howler.js** | 跨浏览器音频引擎，支持音效池和背景音乐 |

### 2.2 为什么不用 Unity/Cocos

| 方案 | 优点 | 缺点 | 结论 |
|------|------|------|------|
| Unity WebGL | 成熟游戏引擎 | 包体大（>10MB）、加载慢、不适合社交裂变场景 | ❌ |
| Cocos Creator | 国内生态好 | 对 Web 优化一般、iOS封装需额外工作 | ❌ |
| Phaser | 轻量2D引擎 | 生态不如 PixiJS、React 集成弱 | ❌ |
| **Next.js + PixiJS** | Web原生、加载快、SEO好、React生态 | 复杂物理/粒子不如Unity | ✅ 本项目不需要复杂物理 |

### 2.3 iOS 封装方案：Capacitor

```
Web App (Next.js)
    ↓ 构建为静态导出 (next export)
    ↓
Capacitor 壳工程
    ├── iOS原生层 (Swift)
    │   ├── Haptic Feedback (振动反馈)
    │   ├── Push Notification
    │   ├── App Store IAP (可选)
    │   └── Share Extension
    └── WebView 加载 Web App
```

**关键配置**：
- `capacitor.config.ts` 中配置 `server.url` 指向线上地址（在线模式）或本地资源（离线模式）
- 图片资源通过 CDN 加载，首屏只需加载当前关卡素材
- 使用 `@capacitor/haptics` 实现点击画作时的触觉反馈
- 使用 `@capacitor/share` 实现原生分享功能

### 2.4 整体架构图

```
┌─────────────────────────────────────────────────┐
│                   客户端                          │
│  ┌───────────────────────────────────────────┐  │
│  │  Next.js App (SSR/SSG)                    │  │
│  │  ├── 页面层: React Components + Tailwind  │  │
│  │  ├── 游戏层: PixiJS Canvas               │  │
│  │  ├── 动画层: Framer Motion + Spine        │  │
│  │  ├── 音频层: Howler.js                    │  │
│  │  └── 状态层: Zustand Store               │  │
│  └───────────────┬───────────────────────────┘  │
│                  │                               │
│  ┌───────────────┴───────────────────────────┐  │
│  │  Capacitor Native Shell (iOS)             │  │
│  │  ├── Haptics · Share · Push · IAP         │  │
│  └───────────────────────────────────────────┘  │
└──────────────────────┬──────────────────────────┘
                       │ HTTPS / WebSocket
┌──────────────────────┴──────────────────────────┐
│                  Supabase                        │
│  ├── PostgreSQL (数据存储)                       │
│  ├── Auth (匿名登录 / 微信 OAuth)               │
│  ├── Realtime (排行榜实时更新)                   │
│  ├── Storage (美术素材 CDN)                      │
│  ├── Edge Functions (关卡校验/防作弊)            │
│  └── pg_cron (每日关卡刷新)                      │
└─────────────────────────────────────────────────┘
```

### 2.5 目录结构

```
cat-art-detective/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # 根布局（字体、主题）
│   │   ├── page.tsx                  # 首页（博物馆入口）
│   │   ├── game/
│   │   │   ├── [levelId]/
│   │   │   │   └── page.tsx          # 游戏主页面
│   │   │   └── result/
│   │   │       └── page.tsx          # 结算页面
│   │   ├── share/
│   │   │   └── [shareId]/
│   │   │       └── page.tsx          # 社交分享落地页（SSR生成OG图）
│   │   └── leaderboard/
│   │       └── page.tsx              # 排行榜页面
│   │
│   ├── components/
│   │   ├── ui/                       # 通用UI组件
│   │   │   ├── Button.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Timer.tsx
│   │   │   ├── HealthBar.tsx
│   │   │   └── MedievalFrame.tsx     # 中世纪装饰边框组件
│   │   ├── game/                     # 游戏核心组件
│   │   │   ├── GameCanvas.tsx        # PixiJS 画布容器
│   │   │   ├── PaintingViewer.tsx    # 画作查看器（支持缩放/平移）
│   │   │   ├── DifferenceMarker.tsx  # 差异标记圆圈动画
│   │   │   ├── CatEscapeAnimation.tsx # 猫逃跑动画播放器
│   │   │   ├── DistractionLayer.tsx  # 第二关干扰效果层
│   │   │   └── JudgePanel.tsx        # 真/假判断按钮面板
│   │   └── museum/                   # 博物馆场景组件
│   │       ├── MuseumHall.tsx        # 博物馆大厅（场景选择）
│   │       ├── ExhibitRoom.tsx       # 展厅入口
│   │       └── PaintingWall.tsx      # 挂画墙
│   │
│   ├── game-engine/                  # 游戏逻辑核心（纯逻辑，无UI）
│   │   ├── LevelManager.ts          # 关卡加载与管理
│   │   ├── DifferenceDetector.ts     # 差异检测逻辑（点击坐标 vs 差异区域）
│   │   ├── ScoreCalculator.ts        # 得分计算（时间加成、连击等）
│   │   ├── DifficultyController.ts   # 难度动态调整控制器
│   │   └── TimerController.ts        # 计时器控制
│   │
│   ├── stores/                       # Zustand 状态管理
│   │   ├── useGameStore.ts           # 游戏状态（关卡、生命、得分）
│   │   ├── useUserStore.ts           # 用户状态（登录、历史记录）
│   │   └── useAudioStore.ts          # 音频状态（开关、音量）
│   │
│   ├── lib/                          # 工具函数
│   │   ├── supabase.ts               # Supabase 客户端
│   │   ├── share.ts                  # 分享工具（生成海报、链接）
│   │   ├── analytics.ts              # 埋点封装
│   │   └── capacitor.ts              # Capacitor 原生桥接
│   │
│   ├── data/                         # 静态关卡数据
│   │   ├── levels/
│   │   │   ├── level1/               # 第一关数据
│   │   │   │   ├── scenes.json       # 12个场景配置
│   │   │   │   └── differences.json  # 差异区域坐标
│   │   │   └── level2/               # 第二关数据
│   │   │       ├── scenes.json
│   │   │       └── differences.json
│   │   └── paintings/                # 画作元数据
│   │       └── catalog.json          # 画作信息（名称、年代、知识点）
│   │
│   ├── assets/                       # 静态资源
│   │   ├── paintings/                # 画作图片
│   │   │   ├── originals/            # 真品
│   │   │   └── forgeries/            # 赝品（每张真品对应多张赝品）
│   │   ├── animations/               # 猫逃跑动画序列帧 / Spine 文件
│   │   ├── audio/                    # 音效与背景音乐
│   │   ├── ui/                       # UI 素材（边框、图标等）
│   │   └── fonts/                    # 中世纪风格字体
│   │
│   └── styles/
│       └── medieval-theme.css        # 中世纪主题全局样式变量
│
├── capacitor/                        # iOS 封装工程
│   ├── ios/                          # Xcode 项目
│   └── capacitor.config.ts
│
├── supabase/                         # Supabase 项目配置
│   ├── migrations/                   # 数据库迁移文件
│   └── functions/                    # Edge Functions
│       ├── verify-result/            # 校验关卡结果（防作弊）
│       ├── daily-challenge/          # 每日挑战生成
│       └── generate-share-image/     # 生成分享海报
│
└── public/
    ├── og-image.png                  # 默认社交分享图
    └── manifest.json                 # PWA manifest
```

---

## 3. 前端设计规范

### 3.1 设计系统 — Design Tokens

所有设计变量统一在 `medieval-theme.css` 和 Tailwind 配置中定义。AI coding 工具在生成 UI 时必须使用这些变量。

```css
/* medieval-theme.css */
:root {
  /* ========== 色彩系统 ========== */

  /* 主色 - 羊皮纸/手抄本色调 */
  --color-parchment:       #F5E6C8;   /* 羊皮纸底色 */
  --color-parchment-dark:  #E8D5A8;   /* 深羊皮纸 */
  --color-ink-brown:       #3E2723;   /* 墨水棕（主文字色） */
  --color-ink-light:       #5D4037;   /* 浅墨色（次要文字） */
  --color-vermilion:       #C62828;   /* 朱砂红（强调/错误） */
  --color-gold-leaf:       #FFD54F;   /* 金箔色（成功/高亮） */
  --color-indigo:          #1A237E;   /* 靛蓝（装饰/链接） */
  --color-forest:          #1B5E20;   /* 深绿（正确反馈） */

  /* 功能色 */
  --color-success:         #2E7D32;
  --color-error:           #C62828;
  --color-warning:         #F9A825;
  --color-info:            #1565C0;

  /* 背景层级 */
  --bg-primary:            #F5E6C8;   /* 主背景 */
  --bg-secondary:          #EDE0C8;   /* 次级背景 */
  --bg-overlay:            rgba(62, 39, 35, 0.7); /* 遮罩层 */
  --bg-canvas:             #FDF8EF;   /* 游戏画布底色 */

  /* ========== 字体系统 ========== */
  --font-display:          'MedievalSharp', 'Noto Serif SC', serif;  /* 标题/装饰文字 */
  --font-body:             'Noto Serif SC', 'Source Han Serif CN', serif;  /* 正文 */
  --font-ui:               'Inter', 'PingFang SC', sans-serif;  /* UI元素/按钮 */

  --text-xs:               0.75rem;   /* 12px - 辅助说明 */
  --text-sm:               0.875rem;  /* 14px - 小字 */
  --text-base:             1rem;      /* 16px - 正文 */
  --text-lg:               1.25rem;   /* 20px - 小标题 */
  --text-xl:               1.5rem;    /* 24px - 标题 */
  --text-2xl:              2rem;      /* 32px - 大标题 */
  --text-3xl:              3rem;      /* 48px - 关卡数字 */

  /* ========== 间距系统 ========== */
  --space-1:               0.25rem;   /* 4px */
  --space-2:               0.5rem;    /* 8px */
  --space-3:               0.75rem;   /* 12px */
  --space-4:               1rem;      /* 16px */
  --space-6:               1.5rem;    /* 24px */
  --space-8:               2rem;      /* 32px */
  --space-12:              3rem;      /* 48px */

  /* ========== 圆角 ========== */
  --radius-sm:             4px;
  --radius-md:             8px;
  --radius-lg:             16px;
  --radius-frame:          2px;       /* 画框几乎直角 */

  /* ========== 阴影 ========== */
  --shadow-card:           0 2px 8px rgba(62, 39, 35, 0.15);
  --shadow-painting:       0 4px 16px rgba(62, 39, 35, 0.25), inset 0 0 30px rgba(62, 39, 35, 0.1);
  --shadow-gold:           0 0 20px rgba(255, 213, 79, 0.4);

  /* ========== 动画 ========== */
  --ease-bounce:           cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-smooth:           cubic-bezier(0.4, 0, 0.2, 1);
  --duration-fast:         150ms;
  --duration-normal:       300ms;
  --duration-slow:         600ms;
  --duration-dramatic:     1200ms;    /* 猫逃跑等戏剧性动画 */

  /* ========== 游戏专用 ========== */
  --painting-max-width:    min(90vw, 500px);
  --painting-aspect-ratio: 3 / 4;
  --frame-border-width:    12px;
  --frame-color-gold:      linear-gradient(135deg, #D4A843, #FFD54F, #D4A843);
  --frame-color-wood:      linear-gradient(135deg, #5D4037, #795548, #5D4037);
}
```

### 3.2 Tailwind 扩展配置

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        parchment:    { DEFAULT: '#F5E6C8', dark: '#E8D5A8' },
        ink:          { DEFAULT: '#3E2723', light: '#5D4037' },
        vermilion:    '#C62828',
        'gold-leaf':  '#FFD54F',
        indigo:       '#1A237E',
        forest:       '#1B5E20',
      },
      fontFamily: {
        display: ['MedievalSharp', 'Noto Serif SC', 'serif'],
        body:    ['Noto Serif SC', 'serif'],
        ui:      ['Inter', 'PingFang SC', 'sans-serif'],
      },
      boxShadow: {
        painting: '0 4px 16px rgba(62,39,35,0.25), inset 0 0 30px rgba(62,39,35,0.1)',
        gold:     '0 0 20px rgba(255,213,79,0.4)',
      },
      animation: {
        'cat-escape':   'catEscape 1.2s cubic-bezier(0.34,1.56,0.64,1)',
        'shake':        'shake 0.5s ease-in-out',
        'glow-pulse':   'glowPulse 2s ease-in-out infinite',
        'parchment-in': 'parchmentUnfold 0.6s ease-out',
      },
    },
  },
}
```

### 3.3 核心 UI 组件规范

#### 3.3.1 MedievalFrame — 画框组件

所有画作必须嵌套在此组件中，它提供统一的中世纪画框外观。

```
视觉结构：
┌──────────────────────────┐  ← 外层金色/木质渐变边框 (12px)
│ ┌──────────────────────┐ │  ← 内层深色细线 (2px)
│ │                      │ │
│ │     画作内容区域      │ │  ← 带 inset shadow 模拟画布纹理
│ │                      │ │
│ │                      │ │
│ └──────────────────────┘ │
│    「凯尔经猫·约850年」   │  ← 画作标签（可选）
└──────────────────────────┘
```

**Props**：
- `variant`: `'gold' | 'wood' | 'stone'` — 画框风格
- `label?`: `string` — 画作名称
- `showAge?`: `boolean` — 是否显示年代标签
- `size`: `'sm' | 'md' | 'lg'` — 尺寸（场景选择用sm，游戏中用lg）

#### 3.3.2 HealthBar — 生命值

```
第一关: ♥ ♥ ♥ ♥ ♥  (5颗爱心，红色填充)
第二关: ♥            (1颗爱心，金色填充，带脉动动画)
```

#### 3.3.3 Timer — 计时器

```
外观：中世纪沙漏图标 + 数字倒计时
第一关：沙漏缓慢流动，数字白色
第二关：沙漏快速流动，最后5秒数字变红 + 闪烁 + 心跳音效
```

#### 3.3.4 JudgePanel — 判断面板

```
┌─────────────────────────────┐
│                             │
│   [ 🔍 这是真品 ]   [ ❌ 这是赝品 ]   │
│                             │
│   ← 左滑查看真品参考 →      │
│                             │
└─────────────────────────────┘

选择"赝品"后进入找不同模式：
┌─────────────────────────────┐
│  点击你认为被篡改的位置      │
│  ┌───────────┬───────────┐  │
│  │  展品画作  │  真品参考  │  │ ← 左右对比（可切换上下布局）
│  │           │           │  │
│  └───────────┴───────────┘  │
│  剩余差异: ●●○ (3个中找到2个)│
└─────────────────────────────┘
```

### 3.4 页面列表与布局

| 页面 | 路由 | 布局类型 | 说明 |
|------|------|---------|------|
| 启动页 | `/` | 全屏 | 博物馆大门动画 → 自动进入大厅 |
| 博物馆大厅 | `/` (渲染后) | 横向滚动 | 12个展厅入口，关卡选择 |
| 游戏主页 | `/game/[levelId]` | 全屏画布 | 核心游戏玩法 |
| 结算页 | `/game/result` | 弹窗覆盖 | 得分、猫收集、分享 |
| 排行榜 | `/leaderboard` | 列表 | 地域排行、好友排行 |
| 分享落地 | `/share/[shareId]` | SSR | 带OG图的分享页（拉新入口） |
| 图鉴页 | `/collection` | 网格 | 已收集的逃跑猫图鉴 |

### 3.5 字体加载策略

```typescript
// app/layout.tsx
import { Inter } from 'next/font/google'
import localFont from 'next/font/local'

// UI字体 - 从Google Fonts加载
const inter = Inter({ subsets: ['latin'] })

// 显示字体 - 本地加载（中世纪风格）
const medievalSharp = localFont({
  src: '../assets/fonts/MedievalSharp-Regular.woff2',
  variable: '--font-display',
})

// 中文衬线 - 从Google Fonts加载
const notoSerifSC = localFont({
  src: '../assets/fonts/NotoSerifSC-Regular.woff2',
  variable: '--font-body',
})
```

### 3.6 响应式断点

```
Mobile Portrait:   < 640px  (主要目标设备)
Mobile Landscape:  640-768px (支持横屏)
Tablet:            768-1024px
Desktop:           > 1024px (分享落地页优化)
```

游戏画布始终以竖屏 Portrait 为主设计，横屏时居中展示并添加左右装饰边栏。

---

## 4. 交互设计规范

### 4.1 核心交互手势

| 手势 | 场景 | 行为 |
|------|------|------|
| **单击/轻触** | 找不同模式 | 标记差异点（出现圆圈反馈） |
| **双指缩放** | 画作查看 | 放大画作细节（第二关必须功能） |
| **单指拖动** | 画作查看 | 平移已放大的画作 |
| **左右滑动** | 博物馆大厅 | 切换展厅 |
| **左右滑动** | 找不同模式 | 在展品与真品之间快速切换 |
| **长按** | 画作 | 显示画作历史知识卡片（浮层） |

### 4.2 反馈系统

#### 4.2.1 找到差异（正确点击）

```
时间线（总计 ~1.5秒）：
0ms    → 点击位置出现金色圆圈，从小到大 scale(0→1) + opacity(0→1)
50ms   → 触觉反馈（iOS: impact light）
100ms  → 圆圈内显示 ✓ 图标
150ms  → 叮~ 音效（音高随连击递增：C→E→G→高C）
200ms  → 差异区域高亮闪烁 2次
500ms  → 得分数字 "+100" 从点击位置浮起消失
800ms  → 若所有差异找齐 → 触发猫逃跑动画
```

#### 4.2.2 点击错误位置

```
时间线（总计 ~0.8秒）：
0ms    → 点击位置出现红色 X 标记
50ms   → 触觉反馈（iOS: notification error）
100ms  → 短促错误音效
200ms  → 生命值减少动画（爱心抖动 → 灰色）
500ms  → X 标记淡出
```

#### 4.2.3 猫逃跑动画（核心情感奖励）

```
时间线（总计 ~3秒）：
0ms     → 画面轻微震动
200ms   → 画作中的猫开始"动起来"（眨眼/摇头）
500ms   → 画框裂开特效
800ms   → 猫从画中跳出，trail 粒子效果
1200ms  → 猫落地，在画框边缘短暂停留
1800ms  → 猫跑向屏幕边缘消失（留下猫爪印）
2500ms  → 画框恢复，但画中猫的位置变成空白轮廓
3000ms  → "已收入图鉴" 提示
```

**不同场景猫的逃跑方式各不相同**：

| 场景 | 逃跑方式 | 动画特点 |
|------|---------|---------|
| 凯尔经猫 | 化为凯尔特结纹后解体飞散 | 粒子效果、螺旋飞出 |
| 演奏猫 | 抱着乐器跳下画框 | 弹跳动作、音符粒子 |
| 恶魔猫 | 阴影化后从画底部渗出 | 暗色烟雾效果 |
| 站立猫 | 像人一样走出画框，挥手告别 | 拟人化步行动画 |
| 贵族猫 | 高傲地踱步走出，身后拖斗篷 | 缓慢优雅的离场 |
| ... | 每只猫有独特的逃跑个性 | 12种不同动画 |

### 4.3 页面转场设计

| 转场 | 动画 | 时长 |
|------|------|------|
| 进入博物馆 | 大门缓缓开启，光线透入 | 1.5s |
| 选择展厅 → 进入游戏 | 镜头推进到画作，放大到全屏 | 0.8s |
| 通关 → 结算 | 羊皮纸从上方卷下展开 | 0.6s |
| 失败 → 重试 | 画框碎裂 → 拼回 | 1.0s |
| 返回大厅 | 镜头拉远 | 0.5s |

### 4.4 第二关专属干扰交互

| 干扰 | 触发条件 | 表现 | 持续时间 |
|------|---------|------|---------|
| **灯光闪烁** | 每15秒 | 画面亮度骤降至30%再恢复 | 0.8s |
| **画面微晃** | 每20秒 | 画布轻微随机偏移 ±3px | 2s |
| **猫遮挡** | 每25秒 | 一只猫从画面前方走过 | 1.5s |
| **墨渍** | 每30秒 | 墨点溅在画面上，需点击擦除 | 直到点击 |
| **蜡烛摇曳** | 持续 | 画面边缘光影随机变化 | 持续 |

---

## 5. 后端设计与数据模型

### 5.1 技术栈：Supabase

| 组件 | 用途 |
|------|------|
| **PostgreSQL** | 关系数据存储 |
| **Supabase Auth** | 匿名登录（自动）+ 后续微信/Apple登录 |
| **Supabase Storage** | 美术素材（paintings bucket）+ 用户生成海报 |
| **Edge Functions** (Deno) | 服务端校验、防作弊、动态难度 |
| **Realtime** | 排行榜实时推送 |
| **pg_cron** | 每日挑战刷新、过期数据清理 |

### 5.2 数据表设计

```sql
-- ============================================================
-- 1. 用户表
-- ============================================================
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id         UUID UNIQUE REFERENCES auth.users(id),   -- Supabase Auth 关联
  nickname        TEXT DEFAULT '鉴定师' || floor(random()*9999)::TEXT,
  avatar_url      TEXT,                                     -- 默认为随机中世纪猫头像
  region          TEXT,                                     -- 省份/城市（排行榜用）
  created_at      TIMESTAMPTZ DEFAULT now(),
  last_active_at  TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 2. 画作目录表（静态数据，由管理员维护）
-- ============================================================
CREATE TABLE paintings (
  id              SERIAL PRIMARY KEY,
  scene_id        INT NOT NULL CHECK (scene_id BETWEEN 1 AND 12),  -- 对应12个场景
  name            TEXT NOT NULL,                     -- 例: "凯尔经猫"
  name_en         TEXT,                              -- "Book of Kells Cat"
  era             TEXT,                              -- "9世纪"
  description     TEXT,                              -- 艺术史简介
  original_url    TEXT NOT NULL,                     -- 真品图片 Storage 路径
  style_tags      TEXT[],                            -- ['celtic', 'manuscript', 'decorative']
  trivia          JSONB                              -- 趣味知识点 {"fact": "...", "source": "..."}
);

-- ============================================================
-- 3. 赝品变体表
-- ============================================================
CREATE TABLE forgeries (
  id              SERIAL PRIMARY KEY,
  painting_id     INT REFERENCES paintings(id),
  level           INT NOT NULL CHECK (level IN (1, 2)),    -- 属于第几关
  difficulty      INT NOT NULL CHECK (difficulty BETWEEN 1 AND 10),  -- 难度评级
  forgery_url     TEXT NOT NULL,                     -- 赝品图片 Storage 路径
  differences     JSONB NOT NULL,                    -- 差异区域数据（见下方格式）
  escape_anim_id  TEXT,                              -- 对应的猫逃跑动画ID
  is_active       BOOLEAN DEFAULT true               -- 是否在当前关卡池中
);

-- differences JSONB 格式示例：
-- [
--   {
--     "id": "diff_001",
--     "type": "color_change",        -- 差异类型
--     "description": "猫耳朵从棕色变为黑色",
--     "region": {                    -- 差异区域（相对坐标 0-1）
--       "x": 0.35, "y": 0.22,
--       "width": 0.08, "height": 0.06,
--       "shape": "circle",           -- circle | rect | polygon
--       "radius": 0.04              -- circle 时的半径
--     },
--     "hint": "注意头部区域的颜色"    -- 提示文案
--   }
-- ]

-- ============================================================
-- 4. 游戏记录表
-- ============================================================
CREATE TABLE game_sessions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES users(id),
  level           INT NOT NULL,                      -- 1 或 2
  started_at      TIMESTAMPTZ DEFAULT now(),
  ended_at        TIMESTAMPTZ,
  status          TEXT DEFAULT 'playing'              -- playing | completed | failed
                  CHECK (status IN ('playing', 'completed', 'failed')),
  total_score     INT DEFAULT 0,
  scenes_cleared  INT DEFAULT 0,                     -- 通过了几个场景
  total_scenes    INT DEFAULT 12,
  mistakes        INT DEFAULT 0,                     -- 错误次数
  time_spent_ms   INT,                               -- 总用时毫秒
  device_info     JSONB                              -- 设备信息（用于兼容性分析）
);

-- ============================================================
-- 5. 场景明细表（每次游戏中每个场景的详细数据）
-- ============================================================
CREATE TABLE scene_results (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id      UUID REFERENCES game_sessions(id) ON DELETE CASCADE,
  forgery_id      INT REFERENCES forgeries(id),
  scene_order     INT NOT NULL,                      -- 在本次游戏中第几个出现
  is_cleared      BOOLEAN DEFAULT false,
  time_spent_ms   INT,
  score           INT DEFAULT 0,
  found_diffs     TEXT[],                            -- 找到的差异ID列表
  missed_diffs    TEXT[],                            -- 未找到的差异ID列表
  wrong_clicks    INT DEFAULT 0,                     -- 点错次数
  used_hint       BOOLEAN DEFAULT false              -- 是否使用了提示
);

-- ============================================================
-- 6. 排行榜表（物化视图，定期刷新）
-- ============================================================
CREATE MATERIALIZED VIEW leaderboard AS
SELECT
  u.id AS user_id,
  u.nickname,
  u.avatar_url,
  u.region,
  MAX(gs.total_score) AS best_score,
  COUNT(CASE WHEN gs.status = 'completed' AND gs.level = 2 THEN 1 END) AS level2_clears,
  AVG(gs.time_spent_ms) FILTER (WHERE gs.status = 'completed') AS avg_clear_time_ms,
  MAX(gs.ended_at) AS last_played
FROM users u
JOIN game_sessions gs ON gs.user_id = u.id
GROUP BY u.id, u.nickname, u.avatar_url, u.region
ORDER BY best_score DESC;

-- 定时刷新（每5分钟）
-- SELECT cron.schedule('refresh_leaderboard', '*/5 * * * *', 'REFRESH MATERIALIZED VIEW CONCURRENTLY leaderboard');

-- ============================================================
-- 7. 分享记录表
-- ============================================================
CREATE TABLE shares (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES users(id),
  session_id      UUID REFERENCES game_sessions(id),
  share_type      TEXT NOT NULL,                     -- 'challenge' | 'result' | 'collection'
  share_channel   TEXT,                              -- 'wechat' | 'link' | 'poster'
  share_url       TEXT,
  og_image_url    TEXT,                              -- 生成的OG图地址
  clicks          INT DEFAULT 0,                     -- 被点击次数
  conversions     INT DEFAULT 0,                     -- 转化为新用户的次数
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 8. 每日挑战表
-- ============================================================
CREATE TABLE daily_challenges (
  id              SERIAL PRIMARY KEY,
  challenge_date  DATE UNIQUE NOT NULL DEFAULT CURRENT_DATE,
  forgery_ids     INT[] NOT NULL,                    -- 当天使用的赝品ID列表
  bonus_rules     JSONB,                             -- 特殊规则（如"只用放大镜"）
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 9. 猫图鉴收集表
-- ============================================================
CREATE TABLE cat_collection (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES users(id),
  painting_id     INT REFERENCES paintings(id),
  unlocked_at     TIMESTAMPTZ DEFAULT now(),
  escape_viewed   BOOLEAN DEFAULT false,             -- 是否回看过逃跑动画
  UNIQUE(user_id, painting_id)
);

-- ============================================================
-- 索引
-- ============================================================
CREATE INDEX idx_game_sessions_user ON game_sessions(user_id);
CREATE INDEX idx_game_sessions_level ON game_sessions(level, status);
CREATE INDEX idx_scene_results_session ON scene_results(session_id);
CREATE INDEX idx_shares_user ON shares(user_id);
CREATE INDEX idx_forgeries_level ON forgeries(level, is_active);
CREATE INDEX idx_daily_challenges_date ON daily_challenges(challenge_date);
CREATE INDEX idx_cat_collection_user ON cat_collection(user_id);

-- ============================================================
-- RLS（行级安全策略）
-- ============================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE scene_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE cat_collection ENABLE ROW LEVEL SECURITY;

-- 用户只能读写自己的数据
CREATE POLICY "users_own_data" ON users
  FOR ALL USING (auth_id = auth.uid());

CREATE POLICY "sessions_own_data" ON game_sessions
  FOR ALL USING (user_id = (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "collection_own_data" ON cat_collection
  FOR ALL USING (user_id = (SELECT id FROM users WHERE auth_id = auth.uid()));

-- 画作和赝品数据所有人可读
CREATE POLICY "paintings_public_read" ON paintings
  FOR SELECT USING (true);

CREATE POLICY "forgeries_public_read" ON forgeries
  FOR SELECT USING (true);
```

### 5.3 Storage Bucket 结构

```
supabase-storage/
├── paintings/
│   ├── originals/
│   │   ├── scene_01_kells_cat.webp
│   │   ├── scene_02_cat_mouse.webp
│   │   └── ...
│   └── forgeries/
│       ├── level1/
│       │   ├── scene_01_forgery_a.webp
│       │   ├── scene_01_forgery_b.webp
│       │   └── ...
│       └── level2/
│           ├── scene_01_forgery_hard_a.webp
│           └── ...
├── animations/
│   ├── escape_kells_cat.json          # Lottie/Spine 动画数据
│   ├── escape_musician_cat.json
│   └── ...
├── audio/
│   ├── bgm_museum.mp3
│   ├── sfx_correct.mp3
│   ├── sfx_wrong.mp3
│   ├── sfx_cat_escape.mp3
│   └── sfx_timer_warning.mp3
└── share-images/
    └── generated/                     # 动态生成的分享海报
```

### 5.4 Edge Functions

#### 5.4.1 verify-result（防作弊校验）

```typescript
// supabase/functions/verify-result/index.ts
// 客户端提交找到的差异 → 服务端验证坐标是否在差异区域内
// 防止客户端篡改得分

interface VerifyRequest {
  session_id: string
  forgery_id: number
  found_differences: Array<{
    diff_id: string
    click_x: number    // 0-1 相对坐标
    click_y: number
    timestamp_ms: number
  }>
}

// 校验逻辑：
// 1. 从 DB 读取该 forgery 的真实差异区域
// 2. 判断每个点击坐标是否在对应差异区域内（圆形/矩形碰撞检测）
// 3. 校验时间戳合理性（不能未来时间、不能间隔<100ms自动化）
// 4. 写入 scene_results 并更新 game_sessions 得分
```

#### 5.4.2 daily-challenge（每日挑战生成）

```typescript
// supabase/functions/daily-challenge/index.ts
// 通过 pg_cron 每日 00:00 UTC+8 触发
// 从 forgeries 池中随机选择当天的关卡组合
// 确保不重复近7天已出现的组合
```

### 5.5 图片资源策略

| 策略 | 说明 |
|------|------|
| **格式** | WebP（支持透明、压缩率高）+ 降级 JPEG |
| **分辨率** | 原图 2048px 长边 → 游戏用 1024px → 缩略图 256px |
| **加载** | 当前场景预加载 + 下一场景后台加载 |
| **缓存** | Supabase Storage CDN + Service Worker 本地缓存 |
| **体积目标** | 单张画作 < 200KB（WebP 1024px） |
| **总资源量** | ~200张 × 200KB ≈ 40MB（分场景按需加载，首屏 < 2MB） |

---

## 6. 核心功能与页面详述

### 6.1 P0 — 启动页 & 博物馆大厅

**启动页**（展示时长 2-3秒）：
```
┌──────────────────────────────┐
│                              │
│        🏛️                    │
│   ～中世纪猫画博物馆～        │
│                              │
│   大门缓缓开启的动画...       │
│                              │
│      「如果世界只有猫」       │
│                              │
└──────────────────────────────┘
```

**博物馆大厅**（横向滚动卡片）：
```
┌──────────────────────────────┐
│  🏛️ 猫猫博物馆              │
│  ─────────────               │
│  ┌────┐ ┌────┐ ┌────┐       │
│  │场景│ │场景│ │场景│ →      │
│  │ 1  │ │ 2  │ │ 3  │       │
│  │凯尔│ │猫鼠│ │演奏│       │
│  │经猫│ │大战│ │  猫│       │
│  │ ✅ │ │ ✅ │ │ 🔒 │       │
│  └────┘ └────┘ └────┘       │
│                              │
│  ← 左右滑动选择展厅 →        │
│                              │
│  ┌──────────────────────┐   │
│  │  开始鉴定（第一关）    │   │
│  └──────────────────────┘   │
│  ┌──────────────────────┐   │
│  │  首席鉴定（第二关）🔥  │   │  ← 通过第一关后解锁
│  └──────────────────────┘   │
│                              │
│  [📖图鉴]  [🏆排行]  [⚙设置]│
└──────────────────────────────┘
```

### 6.2 P0 — 游戏主页面

#### 6.2.1 鉴定模式（查看画作阶段）

```
┌──────────────────────────────┐
│  ♥♥♥♥♥    ⏳ 00:45    #3/12 │  ← HUD: 生命/计时/进度
│──────────────────────────────│
│                              │
│  ┌──────────────────────┐   │
│  │                      │   │
│  │    ┌──────────────┐  │   │  ← 当前展品（可缩放/平移）
│  │    │              │  │   │
│  │    │   画作内容    │  │   │
│  │    │              │  │   │
│  │    └──────────────┘  │   │
│  │   「凯尔经猫·约850年」│   │
│  └──────────────────────┘   │
│                              │
│  ┌──────────┐ ┌──────────┐  │
│  │ ✅ 真品  │ │ ❌ 赝品  │  │  ← 判断按钮
│  └──────────┘ └──────────┘  │
│                              │
│  💡提示（观看广告获取）       │  ← 激励视频入口
└──────────────────────────────┘
```

#### 6.2.2 找不同模式（判断为赝品后）

```
┌──────────────────────────────┐
│  ♥♥♥♥♥    ⏳ 00:30   差异 0/3│
│──────────────────────────────│
│                              │
│  ┌────────────────────────┐ │
│  │    展品（赝品）         │ │  ← 点击标记差异
│  │         🔴 ← 点击位置   │ │
│  │                        │ │
│  └────────────────────────┘ │
│                              │
│  ← 滑动对比 →               │  ← 滑动切换真品/赝品
│                              │
│  ┌────────────────────────┐ │
│  │    真品参考             │ │
│  │                        │ │
│  └────────────────────────┘ │
│                              │
│  找到 ●●○ (2/3)             │  ← 差异进度指示
└──────────────────────────────┘
```

布局模式可切换：
- **上下对比**（默认）：赝品在上，真品在下
- **左右对比**：赝品在左，真品在右（横屏自动切换）
- **叠加模式**：半透明叠加，滑动调整透明度（第二关高级功能）

### 6.3 P0 — 猫逃跑动画 & 结算

```
┌──────────────────────────────┐
│                              │
│  画作中的猫开始动起来...      │
│                              │
│  ┌────────────────────────┐ │
│  │   🐱→                  │ │  ← 猫跳出画框
│  │  （画框裂开特效）       │ │
│  │        🐾 🐾 🐾        │ │  ← 猫爪印轨迹
│  └────────────────────────┘ │
│                              │
│   "凯尔经猫已逃离博物馆！"   │
│                              │
│   ┌──────────────────────┐  │
│   │ 得分: 2,450          │  │
│   │ 用时: 3分42秒        │  │
│   │ 完美鉴定: 8/12       │  │
│   │ 收集猫咪: +1         │  │
│   └──────────────────────┘  │
│                              │
│  [🔄再来一次] [📤分享挑战]   │
│  [🏠返回大厅]               │
└──────────────────────────────┘
```

### 6.4 P0 — 社交分享

**分享海报模板**（SSR 动态生成）：

```
┌──────────────────────────────┐
│  ┌──────────────────────┐   │
│  │  中世纪风格装饰边框   │   │
│  │                      │   │
│  │  "我在猫猫博物馆      │   │
│  │   鉴定出了 8/12       │   │
│  │   只假猫！"           │   │
│  │                      │   │
│  │  [玩家最佳成绩截图]   │   │
│  │                      │   │
│  │  你能看出这只猫       │   │
│  │  是真是假吗？→       │   │
│  │                      │   │
│  │  [小程序码/链接]      │   │
│  └──────────────────────┘   │
└──────────────────────────────┘
```

**分享落地页** (`/share/[shareId]`)：
- SSR 渲染，带 Open Graph 标签（微信/Twitter/Facebook 预览）
- 展示分享者的成绩 + 一张"你来试试"的互动画作预览
- CTA 按钮直达游戏

### 6.5 P1 — 猫图鉴

```
┌──────────────────────────────┐
│  📖 猫咪逃亡图鉴  (8/24)    │
│──────────────────────────────│
│                              │
│  ┌────┐ ┌────┐ ┌────┐      │
│  │ 🐱 │ │ 🐱 │ │ ❓ │      │
│  │凯尔│ │演奏│ │    │      │
│  │经猫│ │  猫│ │未解│      │
│  │    │ │    │ │  锁│      │
│  └────┘ └────┘ └────┘      │
│                              │
│  点击已解锁的猫可：          │
│  • 回看逃跑动画             │
│  • 查看艺术史小知识          │
│  • 查看该猫的中世纪原画      │
│                              │
└──────────────────────────────┘
```

### 6.6 P1 — 排行榜

```
┌──────────────────────────────┐
│  🏆 鉴定师排行榜             │
│  [全国] [本省] [好友]        │
│──────────────────────────────│
│  1. 🥇 猫画大师   12,450分  │
│  2. 🥈 中世纪通   11,200分  │
│  3. 🥉 找茬王者   10,800分  │
│  ...                         │
│  42. 你  ← 高亮    2,450分  │
│──────────────────────────────│
│  今日第二关通关人数: 23      │
│  全服挑战次数: 1,234,567     │
└──────────────────────────────┘
```

---

## 7. 关卡数据结构与配置

### 7.1 关卡配置 JSON 格式

```jsonc
// data/levels/level1/scenes.json
{
  "level": 1,
  "display_name": "新手鉴定师",
  "total_lives": 5,
  "time_per_scene_ms": 60000,
  "distractions_enabled": false,
  "scenes": [
    {
      "scene_id": 1,
      "name": "凯尔经猫",
      "painting_id": 1,
      "forgery_pool": [101, 102, 103],   // 从池中随机选一张赝品
      "order": "sequential",              // sequential | random
      "intro_text": "这幅来自9世纪的凯尔经，描绘了一只缠绕在凯尔特结纹中的猫...",
      "completion_reward": {
        "cat_id": "kells_cat",
        "escape_animation": "escape_kells_spiral",
        "trivia": "凯尔经中的猫实际上反映了当时修道院日常——猫是珍贵的灭鼠伙伴。"
      }
    }
    // ... 12个场景
  ]
}
```

### 7.2 差异区域数据格式

```jsonc
// data/levels/level1/differences.json
{
  "forgery_id": 101,
  "painting_id": 1,
  "image_dimensions": { "width": 1024, "height": 1365 },
  "differences": [
    {
      "id": "diff_001",
      "type": "missing_element",
      "difficulty": 2,
      "description": "左耳缺失",
      "region": {
        "shape": "circle",
        "center_x": 0.35,
        "center_y": 0.18,
        "radius": 0.05
      },
      "hint_text": "仔细看看猫的头部...",
      "visual_description": "真品中猫有两只尖耳朵，赝品中左耳被移除"
    },
    {
      "id": "diff_002",
      "type": "color_change",
      "difficulty": 3,
      "description": "尾巴颜色从棕色变为黑色",
      "region": {
        "shape": "rect",
        "x": 0.55,
        "y": 0.60,
        "width": 0.15,
        "height": 0.25
      },
      "hint_text": "注意身体下半部分的颜色",
      "visual_description": "真品中猫尾为棕色与背景色调一致，赝品中尾巴为纯黑色"
    },
    {
      "id": "diff_003",
      "type": "position_shift",
      "difficulty": 1,
      "description": "装饰边框中的十字架位置上移",
      "region": {
        "shape": "circle",
        "center_x": 0.10,
        "center_y": 0.05,
        "radius": 0.04
      },
      "hint_text": "边框装饰有没有变化？",
      "visual_description": "真品中十字架在边框正中，赝品中上移了约20%"
    }
  ]
}
```

### 7.3 难度参数对照表

```jsonc
// data/difficulty_config.json
{
  "level_1": {
    "differences_per_forgery": { "min": 3, "max": 5 },
    "difference_difficulty_range": [1, 5],
    "time_per_scene_ms": 60000,
    "total_lives": 5,
    "hint_available": true,
    "hint_cost": "watch_ad",
    "wrong_click_penalty": "lose_life",
    "distractions": {
      "enabled": false
    },
    "target_clear_rate": 0.95
  },
  "level_2": {
    "differences_per_forgery": { "min": 1, "max": 2 },
    "difference_difficulty_range": [7, 10],
    "time_per_scene_ms": 15000,
    "total_lives": 1,
    "hint_available": true,
    "hint_cost": "watch_ad",
    "wrong_click_penalty": "game_over",
    "distractions": {
      "enabled": true,
      "light_flicker_interval_ms": 15000,
      "canvas_shake_interval_ms": 20000,
      "cat_crossing_interval_ms": 25000,
      "ink_splash_interval_ms": 30000,
      "candle_ambient": true
    },
    "target_clear_rate": 0.005,
    "dynamic_difficulty": {
      "enabled": true,
      "if_clear_rate_above": 0.02,
      "then": "reduce_time_by_ms: 2000",
      "if_clear_rate_below": 0.001,
      "then_alt": "add_time_ms: 2000"
    }
  }
}
```

---

## 8. AI 技术模块

### 8.1 AI 在本项目中的应用场景

| 场景 | AI 角色 | 技术方案 | 优先级 |
|------|--------|---------|-------|
| **赝品生成辅助** | 辅助美术师快速生成赝品变体 | Claude Vision + DALL-E/Midjourney | P1 |
| **动态难度文案** | 根据玩家水平生成鼓励/挑衅文案 | Claude Haiku (轻量LLM) | P2 |
| **艺术史知识生成** | 为每幅画生成趣味知识卡片 | Claude Sonnet | P1 |
| **分享文案生成** | 个性化分享话术 | Claude Haiku | P2 |
| **智能提示系统** | 根据玩家已尝试区域生成渐进提示 | 规则引擎 + LLM fallback | P2 |

### 8.2 AI Prompt 设计

#### 8.2.1 赝品生成辅助 Prompt（给美术师的工具）

```markdown
# 角色
你是一位精通中世纪欧洲手抄本艺术的伪造鉴定专家。你的任务是为游戏《如果世界只有猫》设计赝品画作的差异方案。

# 输入
- 真品画作图片（附上）
- 场景类别：{scene_category}（如"凯尔经猫"、"演奏猫"等）
- 目标难度等级：{difficulty} (1-10, 其中 1=非常明显, 10=几乎不可能)
- 需要生成的差异数量：{num_differences}

# 输出要求
为该真品设计 {num_differences} 个视觉差异，每个差异包含：

1. **差异类型**：从以下选择
   - `color_change`：颜色改变（指定原色和改后色的hex值）
   - `missing_element`：元素缺失（指定缺失什么）
   - `added_element`：元素添加（指定添加什么）
   - `position_shift`：位置偏移（指定方向和幅度）
   - `size_change`：大小改变（指定缩放比例）
   - `mirror_flip`：镜像翻转（指定水平/垂直）
   - `detail_change`：细节篡改（指定变化的细节）
   - `texture_change`：纹理/笔触改变

2. **差异描述**：用简洁中文描述差异内容
3. **区域坐标**：差异在画面中的相对位置（x: 0-1, y: 0-1）和覆盖范围
4. **可信度评估**：这个差异在该难度下是否合理（太容易/太难/刚好）
5. **历史合理性**：这种差异在真实的中世纪画作伪造中是否有据可循
6. **美术执行建议**：给美术师的具体修改指引

# 约束
- 难度 1-3（第一关用）：差异要明显到"扫一眼就能发现"
- 难度 4-6：需要认真对比才能发现
- 难度 7-9（第二关用）：需要放大画面、仔细比对才能发现
- 难度 10：只有对该时期画风极其熟悉的人才能发现
- 差异必须符合中世纪画作的特征（不能出现现代元素）
- 差异点之间不应过于集中，应分散在画面不同区域
```

#### 8.2.2 艺术史知识卡片生成 Prompt

```markdown
# 角色
你是一位风趣的中世纪艺术史讲解员，专门给年轻人讲述猫在中世纪艺术中的故事。

# 输入
- 画作名称：{painting_name}
- 画作来源：{source}（如"凯尔经"、"玛丽女王诗篇"等）
- 年代：{era}
- 场景类别：{scene_category}

# 输出
生成一张知识卡片，包含：

1. **一句话冷知识**（<30字，要有趣到想分享给朋友）
   例："中世纪的猫在法律上比一头牛还值钱。"

2. **简短故事**（50-80字，讲述这幅画背后的趣事）
   - 要有具体的历史细节
   - 语气轻松幽默，但内容真实
   - 可以适度拟人化猫的视角

3. **"你知道吗？"**（一个出人意料的历史事实，<40字）

# 语气
- 像朋友聊天，不像课本
- 可以用"—"、"..."等标点制造节奏感
- 偶尔用反问句增加互动感
- 不要用emoji（游戏UI会自己加图标）
```

#### 8.2.3 动态鼓励/挑衅文案 Prompt

```markdown
# 角色
你是猫猫博物馆的馆长——一只自称见过所有中世纪名画的高傲猫。

# 输入
- 事件类型：{event}
  - `level1_clear`：第一关通过
  - `level2_fail`：第二关失败
  - `level2_almost`：第二关差一点就过了
  - `level2_clear`：第二关通过（极少数人）
  - `streak_3`：连续3幅画鉴定正确
  - `first_wrong`：第一次判断错误
- 玩家数据：通关场景数 {cleared}，错误次数 {mistakes}，用时 {time}

# 输出
生成 1 条馆长台词（<40字），要求：
- 用猫的口吻（高傲但关心人类）
- level2_fail 时要有"激将法"效果，让玩家想再试
- level2_clear 时要有"不可思议/勉强承认你厉害"的语气
- 不要直白说"再来一次"，要通过角色说话暗示

# 示例
- level2_fail："哼...连这都看不出来，你确定你有眼睛吗？"
- level2_almost："差一点...好吧，本馆长承认你还有点天赋。"
- level2_clear："不...不可能！你怎么做到的？！"
```

### 8.3 AI 调用架构

```
客户端
  │
  ├── 离线功能（不依赖AI）
  │   ├── 关卡数据加载（静态JSON）
  │   ├── 差异检测（本地坐标计算）
  │   ├── 猫逃跑动画（本地播放）
  │   └── 得分计算（本地）
  │
  └── 在线AI功能（通过 Edge Function 代理）
      │
      └── Supabase Edge Function
          │
          ├── /api/generate-trivia    → Claude Sonnet API
          │   输入: painting metadata
          │   输出: 知识卡片 JSON
          │   缓存: 生成后存入 paintings.trivia 字段，不重复调用
          │
          ├── /api/dynamic-dialogue   → Claude Haiku API
          │   输入: event type + player stats
          │   输出: 馆长台词 string
          │   策略: 预生成100条 + 实时补充
          │
          └── /api/forgery-suggest    → Claude Vision API（仅内部工具）
              输入: 真品图 + difficulty params
              输出: 差异设计方案 JSON
              用途: 美术团队的辅助工具，不面向玩家
```

**成本控制策略**：
- 知识卡片：24幅画 × 一次性生成 ≈ $0.5，生成后缓存永久使用
- 馆长台词：预生成100条存入数据库，命中率预计 >90%，仅罕见场景实时调用
- 赝品建议：仅开发阶段使用，不计入运营成本
- **MVP 阶段 AI 月度预算：< $10**

---

## 9. 用户使用旅程图

### 9.1 新用户首次体验（关键路径）

```
时间轴 ─────────────────────────────────────────────────→

[0s] 点击分享链接/扫码
  │
  ↓
[1s] 加载启动页（博物馆大门动画）
  │   ✦ 自动匿名登录（Supabase Anonymous Auth）
  │   ✦ 后台预加载第一关第一场景素材
  │
  ↓
[3s] 博物馆大厅
  │   ✦ 首次进入自动弹出新手引导浮层
  │   ✦ "欢迎来到中世纪猫画博物馆，这里的画作...有些不太对劲。"
  │   ✦ 引导点击"开始鉴定（第一关）"
  │
  ↓
[5s] 进入第一关 - 场景1「凯尔经猫」
  │   ✦ 新手教程覆盖层（3步）：
  │     Step 1: "这幅画是真品还是赝品？" → 指引判断按钮
  │     Step 2: "如果是赝品，找出不同之处" → 指引画作区域
  │     Step 3: "找到所有差异，猫就会逃跑！" → 指引差异计数器
  │   ✦ 教程场景差异非常明显（猫少了一条腿）
  │
  ↓
[30s] 第一个猫逃跑动画 🎉
  │   ✦ 情感高峰 #1："哇它真的跑了！"
  │   ✦ 猫咪收入图鉴提示
  │   ✦ 自动进入下一场景（无需返回大厅）
  │
  ↓
[2-5min] 连续通过12个场景
  │   ✦ 难度缓慢递增但始终简单
  │   ✦ 每通过一个场景都有猫逃跑奖励
  │   ✦ 情感高峰 #2："全部通过了，好简单嘛～"
  │
  ↓
[5min] 第一关通关结算
  │   ✦ 展示成绩 + 收集的猫
  │   ✦ 馆长台词："不错嘛人类...不过第一关谁都能过。"
  │   ✦ 醒目按钮："挑战首席鉴定师（第二关）"
  │   ✦ 小字提示："全球仅0.1%的人通过了第二关"
  │
  ↓
[5.5min] 进入第二关 ← 关键转折点
  │   ✦ 氛围变化：灯光变暗、BGM 变紧张
  │   ✦ 第一幅画：差异极细微 + 15秒时限
  │   ✦ 玩家大概率失败
  │
  ↓
[6min] 第二关失败 ← 核心裂变时刻
  │   ✦ 馆长台词："哼...就这？连一只假猫都认不出来？"
  │   ✦ 情感低谷 → 挫败 + 不甘心
  │   ✦ 三个选项：
  │     [🔄 再试一次]（直接重来）
  │     [📺 看广告获取提示]（激励视频）
  │     [📤 挑战好友]（分享按钮 ← 核心裂变入口）
  │
  ↓ 分支A: 再试一次
[7min+] 反复挑战 → 持续贡献DAU和广告展示
  │
  ↓ 分支B: 分享挑战
[6.5min] 生成分享海报/链接
  │   ✦ "这幅猫画你能看出真假吗？我没看出来..."
  │   ✦ 好友点击 → 回到 [0s]，新用户循环启动
  │
  ↓ 分支C: 观看广告获取提示
[7min] 获得一次提示（差异区域微微发光3秒）
  │   ✦ 继续挑战
```

### 9.2 情感曲线

```
情感值
  高 │          ★猫逃跑动画     ★全部通过！
     │         ╱    ╲          ╱╲
     │        ╱      ╲        ╱  ╲        ★极少数通关第二关
     │       ╱        ╲      ╱    ╲      ╱
  中 │──────╱──────────╲────╱──────╲────╱──────
     │    ╱              ╲╱        ╲  ╱
     │   ╱                          ╲╱
  低 │  ╱                        ★第二关失败
     │ ╱                          (挫败→分享→再来)
     └──────────────────────────────────────→ 时间
      加载  第一关(简单)          第二关(极难)
```

### 9.3 回访用户旅程

```
[回访] 打开游戏
  │
  ├── 路径1: 继续挑战第二关
  │   └── 直接进入第二关（跳过第一关）
  │
  ├── 路径2: 每日挑战（P2功能）
  │   └── 新的画作组合 → 刷排行榜
  │
  └── 路径3: 图鉴收集
      └── 查看已收集的猫 → 回看逃跑动画 → 阅读知识卡片
```

---

## 10. MVP 范围与迭代路线图

### 10.1 MVP（P0）— 核心验证版

**目标**：验证"两关制 + 中世纪猫画鉴真"玩法的吸引力和传播能力

| 功能 | 细节 | 必要性说明 |
|------|------|-----------|
| ✅ 博物馆大厅 | 12场景展示 + 关卡选择 | 基础框架 |
| ✅ 第一关完整流程 | 12场景、每场景3-5个差异 | 建立用户认知和信心 |
| ✅ 第二关完整流程 | 12场景、每场景1-2个极难差异 | 核心难度体验 + 裂变驱动 |
| ✅ 猫逃跑动画 | 至少4种不同动画（复用到12场景） | 核心情感奖励，不可删减 |
| ✅ 基础HUD | 生命值、计时器、进度 | 游戏基础信息 |
| ✅ 结算页 | 得分展示 + 分享按钮 | 裂变入口 |
| ✅ 社交分享 | 生成分享链接/海报 | 核心增长引擎 |
| ✅ 分享落地页 | SSR + OG Meta | 让分享在社交平台有预览 |
| ✅ 匿名登录 | 零摩擦进入游戏 | 降低流失率 |
| ✅ 激励视频广告 | 观看广告获取提示/额外生命 | 核心变现 |
| ✅ 基础数据埋点 | 关卡通关率、分享率、广告观看率 | 数据驱动迭代的基础 |

**MVP 美术资源需求**：
- 真品画作：12张
- 赝品变体：24张（第一关12张 + 第二关12张，最小集）
- 猫逃跑动画：4种（每3个场景复用1种）
- 博物馆场景背景：3张（复用）
- UI 素材：约20个组件
- **总计：~60个美术资源**

**MVP 开发周期预估**：4-6周（1前端 + 1美术）

### 10.2 P1 — 体验完善版

| 功能 | 价值 | 预计周期 |
|------|------|---------|
| 猫图鉴系统 | 提供收集目标，提升长线留存 | 1周 |
| 12种独立逃跑动画 | 每个场景独特体验，增强收集动力 | 2周（美术） |
| 排行榜（全国/省份） | 增加竞争性和回访理由 | 1周 |
| 艺术史知识卡片 | 差异化内容，增加文化价值感 | 0.5周（AI生成+前端展示） |
| 新手引导优化 | 降低首次流失 | 0.5周 |
| 音效系统完善 | BGM + 音效提升沉浸感 | 0.5周 |
| 第二关干扰系统 | 灯光/晃动/猫遮挡/墨渍 | 1周 |
| 200+赝品变体补齐 | 每次游戏体验不同 | 4周（美术） |
| iOS Capacitor 封装 | 进入 App Store | 1周 |

### 10.3 P2 — 增长扩展版

| 功能 | 价值 | 必要性 |
|------|------|-------|
| 每日挑战 | 固定回访理由，日常内容消耗 | 高——提升DAU |
| 好友排行榜 | 社交比较驱动回访 | 高——强化裂变 |
| 馆长角色系统 | AI 生成个性台词，增加角色吸引力 | 中——锦上添花 |
| 多语言（英/日/韩） | 出海拓展市场 | 中——视MVP数据决定 |
| 主题赛季 | 新画作系列（如"文艺复兴猫"、"浮世绘猫"） | 高——长线内容 |
| 微信小程序版 | 触达5亿月活用户 | 高——依赖MVP验证 |
| 对战模式 | 双人实时比拼鉴定速度 | 中——增加社交深度 |
| 成就系统 | 徽章/称号收集 | 低——P1图鉴已部分覆盖 |
| 自定义画作上传 | UGC 内容，用户创作赝品挑战好友 | 低——需审核机制 |

### 10.4 迭代优先级矩阵

```
影响力 ↑
  高 │  每日挑战(P2)    社交分享(P0✅)
     │  微信小程序(P2)  猫逃跑动画(P0✅)
     │  主题赛季(P2)    第二关(P0✅)
     │                  排行榜(P1)
  中 │  好友排行(P2)    图鉴系统(P1)
     │  对战模式(P2)    干扰系统(P1)
     │                  知识卡片(P1)
  低 │  成就系统(P2)    多语言(P2)
     │  UGC上传(P2)
     └──────────────────────────────→ 实现成本
       低                中              高
```

---

## 11. 性能与兼容性要求

### 11.1 性能指标

| 指标 | 目标 | 测量方式 |
|------|------|---------|
| 首屏加载（LCP） | < 2.5秒 | Lighthouse |
| 交互响应（FID） | < 100ms | Web Vitals |
| 布局稳定性（CLS） | < 0.1 | Web Vitals |
| 游戏帧率 | 稳定 60fps | PixiJS ticker |
| 内存占用 | < 150MB | Chrome DevTools |
| 画作加载 | < 500ms/张（CDN命中后） | 自定义埋点 |
| 猫逃跑动画流畅度 | 无卡顿 | 60fps 持续 |

### 11.2 兼容性

| 平台 | 最低版本 | 备注 |
|------|---------|------|
| iOS Safari | 15.0+ | Capacitor 封装后的主要运行环境 |
| Chrome Mobile | 90+ | Android 备用 |
| WeChat WebView | 最新版 | 若做微信小程序分享落地页 |
| Desktop Chrome | 90+ | 分享落地页 |

### 11.3 离线策略

```
Service Worker 缓存策略：
├── 静态资源（JS/CSS/字体）: Cache First
├── 画作图片: Cache First + Stale While Revalidate
├── 关卡配置 JSON: Network First（支持动态调整难度）
├── 猫逃跑动画: Cache First（首次加载后永久缓存）
└── API 请求: Network Only（得分提交等必须在线）
```

---

## 12. 埋点与数据分析

### 12.1 关键埋点事件

```typescript
// 必须埋点的事件（MVP）
interface AnalyticsEvents {
  // 漏斗
  'app_launch':           { source: 'direct' | 'share_link' | 'app_store' }
  'tutorial_start':       {}
  'tutorial_complete':    {}
  'level_start':          { level: 1 | 2 }
  'scene_start':          { level: number, scene_id: number }
  'scene_complete':       { level: number, scene_id: number, time_ms: number, mistakes: number }
  'level_complete':       { level: number, total_score: number, time_ms: number }
  'level_fail':           { level: number, scenes_cleared: number, fail_scene_id: number }

  // 核心行为
  'painting_judge':       { scene_id: number, judged_as: 'real' | 'fake', is_correct: boolean }
  'difference_found':     { scene_id: number, diff_id: string, time_since_start_ms: number }
  'difference_missed':    { scene_id: number, click_x: number, click_y: number }
  'cat_escape_played':    { scene_id: number, animation_id: string }
  'hint_used':            { scene_id: number, source: 'ad' | 'free' }

  // 变现
  'ad_requested':         { placement: 'hint' | 'extra_life' | 'interstitial' }
  'ad_viewed':            { placement: string, duration_ms: number }
  'ad_skipped':           { placement: string }

  // 裂变
  'share_initiated':      { channel: 'wechat' | 'link' | 'poster' | 'other' }
  'share_completed':      { channel: string }
  'share_link_clicked':   { share_id: string }       // 在落地页统计
  'share_converted':      { share_id: string }        // 新用户来自分享

  // 留存
  'collection_viewed':    {}
  'leaderboard_viewed':   {}
  'return_visit':         { days_since_last: number }
}
```

### 12.2 核心看板

| 看板 | 关注指标 | 调优方向 |
|------|---------|---------|
| **难度平衡** | 第二关通关率、各场景失败率分布 | 动态调整差异难度和时间 |
| **裂变漏斗** | 分享率 → 链接点击率 → 新用户转化率 | 优化分享文案和海报 |
| **变现** | 广告请求率 → 观看率 → eCPM | 优化广告触发时机 |
| **留存** | 次留/7留/30留 | 图鉴、排行榜、每日挑战 |
| **体验** | 首场景流失率、教程跳过率 | 优化新手引导 |

---

## 13. 风险与依赖

### 13.1 风险评估

| 风险 | 影响 | 概率 | 缓解方案 |
|------|------|------|---------|
| 美术风格不一致 | 影响沉浸感 | 中 | 在第一张画确定后出风格指南(style guide)，所有后续画作参照 |
| 第二关太难导致用户流失 | 裂变前流失 | 高 | 后台动态调整难度参数；确保第一关体验足够好 |
| 第二关太简单失去话题性 | 无传播势能 | 中 | 监控通关率，<2%时自动调难 |
| 画作版权问题 | 法律风险 | 低 | 中世纪画作已过版权期；原创赝品属于二次创作 |
| iOS 审核被拒 | 延迟上架 | 中 | 确保广告频率符合Apple指南；预留审核修改时间 |
| WebGL 兼容性问题 | 老设备体验差 | 低 | PixiJS 自动降级到 Canvas 2D；设定最低设备要求 |
| Supabase 免费额度超限 | 服务中断 | 低 | MVP阶段完全在免费额度内；爆发期提前升级 |

### 13.2 外部依赖

| 依赖 | 用途 | 替代方案 |
|------|------|---------|
| Supabase | 后端全套 | Firebase / PlanetScale + Cloudflare Workers |
| Vercel | Web 部署 | Cloudflare Pages / Netlify |
| Claude API | AI 内容生成 | 预生成所有内容后离线使用 |
| 广告 SDK | IAA 变现 | Google AdMob / 穿山甲(国内) |
| Capacitor | iOS 封装 | React Native WebView / PWA |

### 13.3 法律合规

- **画作版权**：中世纪画作（5-15世纪）已进入公共领域，可自由使用。游戏中使用的是原创绘制的"仿中世纪风格"画作，属于原创作品。
- **GDPR/隐私**：匿名登录不收集个人信息；若后续添加微信登录需隐私政策。
- **App Store 合规**：广告展示需符合 Apple 的 App Store Review Guidelines 2.5.13（广告不能干扰体验）。
- **未成年人保护**：若在中国大陆运营，需要接入实名认证和防沉迷系统。

---

## 附录 A：技术实现 Quick Reference

### 关键第三方包

```json
{
  "dependencies": {
    "next": "^14.2",
    "react": "^18.3",
    "pixi.js": "^8.0",
    "@pixi/react": "^8.0",
    "framer-motion": "^11",
    "zustand": "^4.5",
    "howler": "^2.2",
    "@supabase/supabase-js": "^2.45",
    "@capacitor/core": "^6.0",
    "@capacitor/haptics": "^6.0",
    "@capacitor/share": "^6.0",
    "satori": "^0.10",
    "@vercel/og": "^0.6"
  },
  "devDependencies": {
    "tailwindcss": "^4.0",
    "typescript": "^5.5",
    "@types/howler": "^2.2"
  }
}
```

### 关键 API 端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/game/start` | POST | 开始新游戏会话 |
| `/api/game/verify` | POST | 校验找差异结果（防作弊） |
| `/api/game/complete` | POST | 提交游戏结果 |
| `/api/share/create` | POST | 生成分享链接和海报 |
| `/api/leaderboard` | GET | 获取排行榜数据 |
| `/api/daily-challenge` | GET | 获取今日挑战配置 |

---

*PRD 结束。此文档可直接作为 AI Coding 工具（Claude Code / Cursor）的输入上下文。建议开发时按 MVP (P0) → P1 → P2 的顺序逐步实现。*
