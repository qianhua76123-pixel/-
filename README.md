# 如果世界只有猫 - 中世纪猫画博物馆

> Cat Art Detective - 找出赝品中的破绽，让假画中的猫逃跑！

## 🎮 游戏简介

在这座中世纪猫画博物馆中扮演鉴定师，对比真品与展品，找出赝品中的破绽。识别成功后，假画中的猫会跳出画框逃跑。

- **第一关「新手鉴定师」**：95%+ 通关率，差异明显，轻松上手
- **第二关「首席鉴定师」**：0.1%-1% 通关率，极难差异，极限挑战

## 🚀 技术栈

- **前端框架**: Next.js 14 (App Router)
- **游戏渲染**: PixiJS 8
- **动画库**: Framer Motion
- **状态管理**: Zustand
- **样式方案**: Tailwind CSS 4
- **后端**: Supabase (PostgreSQL + Auth + Storage)
- **部署**: Vercel
- **iOS 封装**: Capacitor

## 📦 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制环境变量示例文件并填入你的 Supabase 配置：

```bash
cp .env.example .env.local
```

编辑 `.env.local`：

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:34567](http://localhost:34567) 开始游戏！

## 📁 项目结构

```
cat-art-detective/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx          # 根布局
│   │   ├── page.tsx            # 启动页
│   │   ├── museum/             # 博物馆大厅
│   │   ├── game/               # 游戏页面
│   │   │   ├── [levelId]/      # 游戏主页面
│   │   │   └── result/         # 结算页面
│   │   └── share/              # 分享落地页
│   │
│   ├── components/
│   │   ├── ui/                 # 通用 UI 组件
│   │   │   ├── MedievalFrame   # 中世纪画框
│   │   │   ├── HealthBar       # 生命值
│   │   │   ├── Timer           # 计时器
│   │   │   └── JudgePanel      # 判断面板
│   │   ├── game/               # 游戏组件
│   │   └── museum/             # 博物馆组件
│   │
│   ├── game-engine/            # 游戏逻辑核心
│   ├── stores/                 # Zustand 状态管理
│   ├── lib/                    # 工具函数
│   │   ├── supabase.ts         # Supabase 客户端
│   │   └── analytics.ts        # 数据埋点
│   ├── data/                   # 静态关卡数据
│   └── styles/                 # 全局样式
│
├── supabase/                   # Supabase 配置
│   ├── migrations/             # 数据库迁移
│   └── functions/              # Edge Functions
│
└── capacitor/                  # iOS 封装
```

## 🎯 开发路线图

### MVP (P0) - 核心验证版

- [x] 项目初始化和基础配置
- [x] 博物馆大厅页面
- [x] 游戏主页面（基础玩法）
- [x] 结算页面
- [x] 第一关关卡数据（12 场景）
- [ ] 第二关关卡数据（12 场景）
- [ ] 猫逃跑动画系统
- [ ] 社交分享功能
- [ ] Supabase 数据库集成
- [ ] 数据埋点

### P1 - 体验完善版

- [ ] 猫图鉴系统
- [ ] 12 种独立逃跑动画
- [ ] 排行榜
- [ ] 艺术史知识卡片
- [ ] 音效系统
- [ ] 第二关干扰系统
- [ ] iOS Capacitor 封装

### P2 - 增长扩展版

- [ ] 每日挑战
- [ ] 好友排行榜
- [ ] 馆长角色系统（AI 生成台词）
- [ ] 多语言支持
- [ ] 微信小程序版

## 🎨 设计规范

### 色彩系统

- **羊皮纸色**: `#F5E6C8` (主背景)
- **墨水棕**: `#3E2723` (主文字色)
- **金箔色**: `#FFD54F` (成功/高亮)
- **朱砂红**: `#C62828` (错误/强调)

### 字体系统

- **标题**: MedievalSharp / Noto Serif SC
- **正文**: Noto Serif SC
- **UI**: Inter / PingFang SC

## 📊 数据埋点

关键埋点事件：

- `app_launch`: 应用启动
- `level_start`: 关卡开始
- `scene_complete`: 场景完成
- `difference_found`: 找到差异
- `cat_escape_played`: 猫逃跑动画播放
- `share_initiated`: 分享发起
- `ad_viewed`: 广告观看

详见 `src/lib/analytics.ts`

## 🛠️ 开发命令

```bash
# 开发
npm run dev

# 构建
npm run build

# 生产启动
npm start

# 代码检查
npm run lint
```

## 📱 iOS 封装

### 1. 安装 Capacitor CLI

```bash
npm install -g @capacitor/cli
```

### 2. 构建 Web App

```bash
npm run build
```

### 3. 添加 iOS 平台

```bash
npx cap add ios
```

### 4. 在 Xcode 中打开

```bash
npx cap open ios
```

### 5. 运行和发布

在 Xcode 中选择设备并运行，或 Archive 后发布到 App Store。

## 📝 许可证

MIT License

---

**开发文档**: 详见 `PRD_如果世界只有猫.md`
