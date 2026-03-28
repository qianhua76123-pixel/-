# 美术素材需求清单

> 本文档列出游戏所需的所有美术资源，当前使用占位符，后续批量替换

## 📋 资源分类

### 1. 画作资源（Paintings）

#### 第一关 - 真品画作（12 张）
| 场景 ID | 名称 | 文件名建议 | 尺寸 | 备注 |
|--------|------|-----------|------|------|
| 1 | 凯尔经猫 | `scene_01_kells_cat.webp` | 1024x1365 | 9 世纪爱尔兰 |
| 2 | 猫鼠大战 | `scene_02_cat_mouse.webp` | 1024x1365 | 13 世纪法国 |
| 3 | 演奏猫 | `scene_03_musician_cat.webp` | 1024x1365 | 14 世纪 |
| 4 | 恶魔猫 | `scene_04_demon_cat.webp` | 1024x1365 | 15 世纪宗教 |
| 5 | 站立猫 | `scene_05_standing_cat.webp` | 1024x1365 | 12 世纪 |
| 6 | 贵族猫 | `scene_06_noble_cat.webp` | 1024x1365 | 14 世纪意大利 |
| 7 | 狩猎猫 | `scene_07_hunting_cat.webp` | 1024x1365 | 13 世纪 |
| 8 | 花园猫 | `scene_08_garden_cat.webp` | 1024x1365 | 15 世纪草药书 |
| 9 | 教堂猫 | `scene_09_church_cat.webp` | 1024x1365 | 12 世纪彩色玻璃 |
| 10 | 城堡猫 | `scene_10_castle_cat.webp` | 1024x1365 | 14 世纪壁画 |
| 11 | 市集猫 | `scene_11_market_cat.webp` | 1024x1365 | 15 世纪 |
| 12 | 森林猫 | `scene_12_forest_cat.webp` | 1024x1365 | 13 世纪狩猎图鉴 |

#### 第一关 - 赝品变体（每幅画 3 个变体，共 36 张）
- 文件名格式：`scene_XX_forgery_A.webp`, `scene_XX_forgery_B.webp`, `scene_XX_forgery_C.webp`
- 每张赝品需根据 `differences.json` 中的差异数据进行修改
- 差异类型：缺失元素、颜色变化、位置偏移、大小变化等

#### 第二关 - 赝品变体（每幅画 3 个变体，共 36 张）
- 文件名格式：`scene_XX_forgery_hard_A.webp` 等
- 差异更隐蔽，难度等级 7-10

### 2. 动画资源（Animations）

#### 猫逃跑动画（12 种，每种约 3 秒）
| 场景 | 动画类型 | 文件名建议 | 格式 | 描述 |
|------|---------|-----------|------|------|
| 1 | 螺旋飞出 | `escape_kells_spiral.json` | Lottie/Spine | 凯尔特结纹解体 |
| 2 | 追逐跳跃 | `escape_mouse_chase.json` | Lottie/Spine | 抱着老鼠跳走 |
| 3 | 音乐演奏 | `escape_musician.json` | Lottie/Spine | 边演奏边离开 |
| 4 | 阴影渗出 | `escape_demon_shadow.json` | Lottie/Spine | 暗影化消散 |
| 5 | 拟人行走 | `escape_standing_walk.json` | Lottie/Spine | 像人一样走出 |
| 6 | 高傲踱步 | `escape_noble_proud.json` | Lottie/Spine | 优雅离场 |
| 7 | 扑击 | `escape_hunting_pounce.json` | Lottie/Spine | 狩猎姿态 |
| 8 | 跳跃 | `escape_garden_hop.json` | Lottie/Spine | 花丛中跳跃 |
| 9 | 祝福 | `escape_church_blessing.json` | Lottie/Spine | 神圣光芒中消失 |
| 10 | 巡逻 | `escape_castle_patrol.json` | Lottie/Spine | 城堡巡逻步态 |
| 11 | 冲刺 | `escape_market_dash.json` | Lottie/Spine | 快速穿过市集 |
| 12 | 飞跃 | `escape_forest_leap.json` | Lottie/Spine | 森林中飞跃 |

**第二关动画**：同上 12 种，但更快速/更华丽（文件名加 `_hard` 后缀）

#### 特效动画
- 画框裂开：`frame_crack.json`
- 粒子效果：`particles_gold.json`
- 猫爪印：`paw_prints.png` (序列帧)
- 差异标记圆圈：`marker_circle.png` (可程序生成)

### 3. UI 资源（UI Elements）

#### 图标
| 名称 | 文件名 | 尺寸 | 用途 |
|------|--------|------|------|
| 爱心 | `icon_heart.svg` | 64x64 | 生命值 |
| 沙漏 | `icon_timer.svg` | 64x64 | 计时器 |
| 提示灯泡 | `icon_hint.svg` | 64x64 | 提示按钮 |
| 正确标记 | `icon_check.svg` | 64x64 | 正确反馈 |
| 错误标记 | `icon_cross.svg` | 64x64 | 错误反馈 |
| 分享 | `icon_share.svg` | 64x64 | 分享按钮 |
| 返回 | `icon_back.svg` | 64x64 | 返回按钮 |
| 设置 | `icon_settings.svg` | 64x64 | 设置按钮 |
| 图鉴 | `icon_collection.svg` | 64x64 | 图鉴按钮 |
| 排行 | `icon_leaderboard.svg` | 64x64 | 排行榜按钮 |

#### 装饰元素
| 名称 | 文件名 | 尺寸 | 用途 |
|------|--------|------|------|
| 金色画框 | `frame_gold.png` | 500x667 | 金箔画框 |
| 木质画框 | `frame_wood.png` | 500x667 | 木质画框 |
| 石质画框 | `frame_stone.png` | 500x667 | 石质画框 |
| 中世纪边框 | `border_medieval.png` | 100x100 | 可平铺边框 |
| 羊皮纸纹理 | `texture_parchment.png` | 512x512 | 背景纹理 |
| 画布纹理 | `texture_canvas.png` | 512x512 | 画作背景 |

#### 按钮状态
- 每个按钮需要 3 个状态：正常、悬停、按下
- 文件名格式：`btn_name_normal.png`, `btn_name_hover.png`, `btn_name_pressed.png`

### 4. 音效资源（Audio）

#### 音效（SFX）
| 名称 | 文件名 | 时长 | 用途 |
|------|--------|------|------|
| 正确 | `sfx_correct.mp3` | 0.5s | 找到差异 |
| 错误 | `sfx_wrong.mp3` | 0.3s | 点击错误 |
| 判断正确 | `sfx_judge_correct.mp3` | 0.4s | 判断真伪正确 |
| 判断错误 | `sfx_judge_wrong.mp3` | 0.3s | 判断真伪错误 |
| 猫逃跑 | `sfx_cat_escape.mp3` | 2s | 猫逃跑动画 |
| 时间警告 | `sfx_timer_warning.mp3` | 0.5s | 剩余 5 秒 |
| 按钮点击 | `sfx_button_click.mp3` | 0.1s | UI 按钮 |
| 关卡完成 | `sfx_level_complete.mp3` | 1s | 完成场景 |
| 游戏结束 | `sfx_game_over.mp3` | 1.5s | 失败 |
| 提示 | `sfx_hint.mp3` | 0.5s | 使用提示 |
| 连击 1-5 | `sfx_combo_1.mp3` ~ `sfx_combo_5.mp3` | 0.3s | 连击音阶 |

#### 背景音乐（BGM）
| 名称 | 文件名 | 时长 | 循环 | 用途 |
|------|--------|------|------|------|
| 博物馆大厅 | `bgm_museum.mp3` | 2:00 | 是 | 大厅页面 |
| 游戏第一关 | `bgm_game_level1.mp3` | 2:30 | 是 | 第一关（轻松） |
| 游戏第二关 | `bgm_game_level2.mp3` | 2:00 | 是 | 第二关（紧张） |
| 结算页面 | `bgm_result.mp3` | 1:30 | 是 | 结算页面 |

### 5. 字体资源（Fonts）

| 名称 | 文件名 | 用途 | 授权 |
|------|--------|------|------|
| MedievalSharp | `MedievalSharp-Regular.woff2` | 标题/装饰文字 | Google Fonts |
| Noto Serif SC | `NotoSerifSC-Regular.woff2` | 中文正文 | Google Fonts |
| Inter | `Inter-Regular.woff2` | UI 元素 | SIL Open Font |

## 📁 目录结构

```
src/assets/
├── paintings/
│   ├── originals/          # 真品画作（12 张）
│   │   ├── scene_01_kells_cat.webp
│   │   ├── scene_02_cat_mouse.webp
│   │   └── ...
│   └── forgerys/           # 赝品变体（72 张）
│       ├── level1/
│       │   ├── scene_01_forgery_A.webp
│       │   └── ...
│       └── level2/
│           └── ...
├── animations/
│   ├── escape_kells_spiral.json
│   ├── escape_mouse_chase.json
│   └── ...
├── audio/
│   ├── sfx/
│   │   ├── sfx_correct.mp3
│   │   └── ...
│   └── bgm/
│       ├── bgm_museum.mp3
│       └── ...
├── ui/
│   ├── icons/
│   │   ├── icon_heart.svg
│   │   └── ...
│   ├── frames/
│   │   ├── frame_gold.png
│   │   └── ...
│   └── buttons/
│       ├── btn_primary_normal.png
│       └── ...
└── fonts/
    ├── MedievalSharp-Regular.woff2
    ├── NotoSerifSC-Regular.woff2
    └── Inter-Regular.woff2
```

## 🎨 美术风格指南

### 色彩规范
- **主色调**：羊皮纸色 (#F5E6C8)、墨水棕 (#3E2723)
- **强调色**：金箔色 (#FFD54F)、朱砂红 (#C62828)
- **功能色**：成功绿 (#2E7D32)、错误红 (#C62828)

### 风格要求
- **中世纪手抄本风格**：参考凯尔经、林迪斯法恩福音书
- **装饰性边框**：凯尔特结纹、藤蔓花纹
- **色彩沉稳**：避免过于鲜艳的现代色彩
- **纹理质感**：羊皮纸、画布、木质纹理

### 技术规范
- **图片格式**：WebP（透明通道用 PNG 降级）
- **分辨率**：画作 1024x1365，UI 元素@2x/@3x
- **文件大小**：单张画作 < 200KB，UI 元素 < 50KB
- **命名规范**：小写 + 下划线，如 `scene_01_kells_cat.webp`

## 🔄 占位符替换流程

1. **准备阶段**
   - 收集所有美术资源
   - 按照目录结构整理
   - 检查文件命名

2. **替换阶段**
   - 将资源放入 `src/assets/` 对应目录
   - 更新 `GameCanvas.tsx` 中的 `paintingUrl` 参数
   - 更新 `CatEscapeAnimation.tsx` 中的动画加载

3. **测试阶段**
   - 检查所有资源加载正常
   - 测试动画流畅度（60fps）
   - 优化文件大小和加载速度

4. **优化阶段**
   - 实现资源预加载
   - 添加加载进度条
   - 实现 CDN 部署

## 📝 当前占位符

### 画作占位符
- 当前使用色块 + emoji 代替
- 位置：`GameCanvas.tsx` 中的 `showPlaceholder` 函数

### 动画占位符
- 当前使用 Framer Motion + emoji 动画
- 位置：`CatEscapeAnimation.tsx`

### 音效占位符
- 当前使用控制台日志输出
- 位置：`audio.ts`

---

**备注**：所有占位符都已用 TODO 标记，方便后续批量替换。
