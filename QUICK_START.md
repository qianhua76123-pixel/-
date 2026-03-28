# 快速启动指南

> 30 秒内启动并运行游戏！

## 🚀 立即开始

### 1. 启动开发服务器

```bash
# 如果服务器未运行
npm run dev

# 如果端口被占用，先停止 Node 进程
Get-Process | Where-Object {$_.ProcessName -like "*node*"} | Stop-Process -Force
npm run dev
```

### 2. 访问游戏

打开浏览器访问：
```
http://localhost:3000
```

## 🎮 游戏流程

### 完整体验路径

```
1. 启动页 (2.5 秒)
   ↓ 自动跳转
2. 博物馆大厅
   ↓ 点击"开始鉴定"
3. 游戏第 1 关
   ↓ 判断真伪 → 找差异 → 猫逃跑
   ↓ 重复 12 次
4. 结算页面
   ↓ 查看成绩 → 分享
   ↓ 再来一次/返回大厅
```

## 📱 测试建议

### 移动端测试（推荐）
1. 打开 Chrome DevTools (F12)
2. 点击设备切换图标 (Ctrl+Shift+M)
3. 选择设备：
   - iPhone 12 Pro (390x844)
   - iPhone 14 Pro Max (430x932)
   - iPad Air (820x1180)
4. 体验完整流程

### 桌面端测试
- 标准窗口：1366x768
- 全屏测试：F11
- 缩放测试：Ctrl+/-

## 🎯 测试清单

### 启动页
- [ ] 加载进度条动画流畅
- [ ] 粒子跳动效果
- [ ] 2.5 秒后自动跳转

### 博物馆大厅
- [ ] 12 个场景卡片横向滚动
- [ ] 悬停放大效果
- [ ] 关卡选择按钮正常
- [ ] 导航按钮响应

### 游戏页面
- [ ] HUD 信息栏显示正确
- [ ] 场景介绍清晰
- [ ] 判断按钮可用
- [ ] 点击画作有反馈
- [ ] 差异进度更新
- [ ] 连击显示正常
- [ ] 猫逃跑动画播放
- [ ] 提示弹窗可用

### 结算页面
- [ ] 成绩显示正确
- [ ] 评级徽章显示
- [ ] 馆长台词显示
- [ ] 按钮功能正常
- [ ] 分享弹窗可用

## 🐛 常见问题

### Q: 页面显示空白
**A**: 检查控制台是否有错误，确保 npm install 已完成

### Q: 样式错乱
**A**: 清除浏览器缓存，硬刷新 (Ctrl+Shift+R)

### Q: 动画卡顿
**A**: 关闭浏览器其他标签，释放内存

### Q: 点击无响应
**A**: 检查控制台，可能是 JavaScript 错误

## 🎨 当前占位符说明

### 会替换的资源
- 🐱🏛️🎨 等 emoji → SVG 图标
- 渐变色背景 → 美术纹理
- CSS 动画 → Lottie/Spine 动画
- 色块画作 → WebP 图片

### 保留的框架
- ✅ 所有 UI 布局
- ✅ 按钮和交互
- ✅ 动画效果
- ✅ 响应式设计

## 📊 性能指标

### 预期表现
- 首屏加载：<2 秒
- 页面切换：<300ms
- 动画帧率：60fps
- 触摸响应：<100ms

### 检查方法
```javascript
// Chrome DevTools Console
performance.getEntriesByType('paint')
```

## 🔧 开发技巧

### 快速刷新
修改代码后自动热更新，无需手动刷新

### 检查响应式
```
Chrome DevTools → Device Toolbar → 选择设备
```

### 查看动画
```
Chrome DevTools → More tools → Animations
```

### 性能分析
```
Chrome DevTools → Performance → Record
```

## 📱 移动端真机测试

### 方法 1: 局域网访问
1. 查看本机 IP 地址
   ```bash
   ipconfig  # Windows
   ifconfig  # Mac/Linux
   ```
2. 手机访问：`http://你的IP:3000`
3. 确保手机和电脑在同一 WiFi

### 方法 2: ngrok 内网穿透
```bash
# 安装 ngrok
npm install -g ngrok

# 启动
ngrok http 3000

# 获取公网 URL，手机扫码访问
```

## 🎯 下一步

### 立即可做
1. ✅ 体验完整游戏流程
2. ✅ 测试不同设备适配
3. ✅ 检查所有交互动画

### 后续工作
1. 准备美术素材（参考 ASSETS_GUIDE.md）
2. 批量替换占位符
3. 性能优化
4. 添加新关卡

## 📚 相关文档

- `README.md` - 项目总览
- `UI_OPTIMIZATION_COMPLETE.md` - UI 优化详解
- `ASSETS_GUIDE.md` - 美术需求清单
- `PROGRESS_UPDATE.md` - 开发进展

## 💡 提示

- 按 `H` 键可以回大厅（开发快捷键）
- 按 `R` 键可以重置游戏（开发功能）
- 控制台输入 `location.href='/museum'` 可快速返回大厅

---

**祝游戏愉快！** 🎮🐱

如有问题，请查看控制台错误或联系开发团队。
