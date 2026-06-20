# 🍅 Pomodoro 番茄钟

一个简洁高效的桌面番茄钟,基于 **Electron + React + Vite**。

## ✨ 特性

- **三种模式**:专注(25min)/ 短休息(5min)/ 长休息(15min),每完成 4 个专注自动进入长休息
- **任务清单**:添加 / 编辑 / 完成 / 删除,可与本次专注关联,自动累计完成数
- **统计页**:今日/本周番茄数和专注时长,7 日柱状图 + 30 日折线图
- **桌面通知 + 提示音**:每个阶段结束自动提醒
- **托盘图标 + 全局快捷键**(Ctrl+Alt+P 开始/暂停)
- **深色 / 浅色主题切换**
- **现代简约 UI**:番茄红主色调,圆角卡片,大号计时器

## 🛠 技术栈

| 层 | 选型 |
|---|---|
| 桌面壳 | Electron 32 |
| 渲染 | React 18 + Vite 5 |
| 样式 | Tailwind CSS 3 |
| 状态 | Zustand 4 |
| 图表 | Recharts 2 |
| 持久化 | electron-store |

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

> ⚠️ 如果网络无法访问 GitHub 下载 electron 二进制,会卡在 `electron postinstall` 阶段。可以用国内镜像:
>
> ```bash
> npm config set ELECTRON_MIRROR https://npmmirror.com/mirrors/electron/
> npm install
> ```

### 2. 开发模式

```bash
npm run dev
```

会同时启动 Vite (5173) 和 Electron。Electron 窗口加载 `http://localhost:5173`。

### 3. 打包 Windows .exe

```bash
npm run build
```

产物在 `release/Pomodoro Setup 0.1.0.exe`(NSIS 安装器,可在安装时选择目录)。

### 4. 仅浏览器模式(无 Electron 时)

```bash
npm run dev:vite
```

打开 `http://localhost:5173` 即可使用。所有功能(计时、任务、统计、设置、声音、深色模式)都能跑,**仅系统通知和托盘不可用**。打开 DevTools 可看到 `window.api` 不存在时自动降级。

> 数据持久化:浏览器模式用 `localStorage`,Electron 模式用 `electron-store`(`%APPDATA%/Pomodoro/config.json`)。

### 5. 部署到 GitHub Pages

完整步骤见 **[docs/GITHUB_PAGES_DEPLOY.md](./docs/GITHUB_PAGES_DEPLOY.md)**,包括:

- 创建仓库 + 推送源码
- `vite build` 生成静态站
- 推 `gh-pages` 分支 + 启用 Pages
- 拿到公开 URL:`https://<用户名>.github.io/pomodoro-timer/`
- 进阶:GitHub Actions 自动部署

## 📂 目录结构

```
├── electron/                # Electron 主进程(.cjs)
│   ├── main.cjs             # 窗口/生命周期/菜单
│   ├── preload.cjs          # 安全 IPC 桥(contextBridge)
│   ├── ipc/
│   │   ├── store.cjs        # electron-store 包装
│   │   ├── timer.cjs        # 倒计时引擎(主进程唯一权威)
│   │   ├── notify.cjs       # 系统通知
│   │   ├── tray.cjs         # 托盘 + 全局快捷键
│   │   └── _util.cjs
│   └── assets/              # 托盘图标、提示音
├── shared/
│   └── defaults.cjs         # 主/渲染端共享的默认值
├── src/                     # React 渲染端
│   ├── App.jsx              # 水合 + IPC 订阅
│   ├── components/
│   │   ├── layout/          # AppShell + SideNav
│   │   ├── timer/           # 计时器(ProgressRing, TimerDisplay, …)
│   │   ├── tasks/           # 任务清单
│   │   ├── stats/           # 统计页(recharts)
│   │   ├── settings/        # 设置
│   │   └── common/          # Button, Card, Modal, IconButton
│   ├── store/               # Zustand 状态
│   ├── lib/                 # ipc.js, format.js, constants.js, fallbackTimer.js
│   ├── index.css            # Tailwind directives
│   └── main.jsx
├── tailwind.config.js
├── vite.config.js
└── package.json
```

## 🎯 核心设计

### 主进程为唯一权威

倒计时状态由 `electron/ipc/timer.cjs` 维护,渲染端只做投影。这样:
- 多个窗口/托盘不会出现状态漂移
- 崩溃/重启后能恢复(`electron-store` 持久化)
- 暂停/继续用 `Date.now()` 差值重算 `startedAt`,长时间运行不漂移

### 模式自动切换

```
work (25m) ──end──▶ short break (5m) ──end──▶ work
work (25m) ──end──▶ short break (5m) ──end──▶ work
work (25m) ──end──▶ short break (5m) ──end──▶ work
work (25m) ──end──▶ long break (15m) ──end──▶ work  (cycle 重置)
```

### 浏览器兼容

`src/lib/fallbackTimer.js` 提供与主进程一致的接口,当 `window.api` 不存在时(`!isElectron`),所有 timer 调用走渲染端兜底,数据用 `localStorage`。这样在浏览器里就能体验完整功能。

## 🔧 常见问题

**Q: 计时器跑得太快/太慢?**
A: 不会。倒计时用 `Date.now()` 差值,不是简单计数器。GC 暂停、机器休眠都不影响。

**Q: 关掉再开,计时会丢吗?**
A: 不会。`currentTimer.startedAt` 和 `remainingSec` 都持久化在 `electron-store`。

**Q: 怎么改默认时长?**
A: 设置页 → 时长设置。所有调整实时生效,会持久化。

**Q: 托盘图标怎么自定义?**
A: 把 `electron/assets/icon.png` 换成 256×256 的 PNG(推荐透明背景)。

**Q: 打包后文件多大?**
A: 大约 150-180 MB(Electron 通用大小)。如需瘦身,可用 `electron-builder` 的 split chunks 或换 Tauri。

## 📝 许可证

MIT
