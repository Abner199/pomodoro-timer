# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概览

桌面番茄钟 (Pomodoro)。Electron 32 + React 18 + Vite 5,Windows 平台。倒计时引擎跑在 Electron 主进程,渲染端只做投影。提供了无 Electron 时的浏览器降级模式(同一套 UI 在 `npm run dev:vite` 下完整可用)。

**已知非目标**:
- 没有配置 lint 或 test 脚本(`package.json` 没有 `lint` / `test`)。如有需要自行加 ESLint/Vitest。
- 没有 CI/CD 配置。

## 常用命令

```bash
npm install            # 安装依赖 (Electron 二进制可能需要 ELECTRON_MIRROR 镜像,见 README)
npm run dev:vite       # 仅浏览器模式: http://localhost:5173 (无系统通知/托盘)
npm run dev:electron   # 仅 Electron 主进程 (等待 vite:5173 后启动)
npm run dev            # 同时启动 vite + electron (concurrently)
npm run build:web      # 只产出渲染端到 dist/
npm run build          # vite build + electron-builder → release/Pomodoro Setup *.exe (NSIS x64)
npm run preview        # 预览 vite 构建产物
```

## 架构关键点

### 主进程为唯一权威时钟

倒计时状态由 `electron/ipc/timer.cjs` 持有,渲染端只接收 `timer:tick` (1Hz) 和 `state:sync` (变更时) 事件做投影。
- 漂移抗性:`computeRemaining()` 用 `Date.now() - startedAt` 算剩余,不是 interval 递减
- 暂停/继续:暂停时把当前剩余时间冻结为 `remainingSec`,继续时把 `startedAt` 换算成"等价时间戳"
- 阶段结束:`handlePhaseEnd()` 累计 `stats.byDay[dateKey]`,推进 mode (每 4 work → long break),触发 `timer:phaseEnd`,最后广播 `state:sync`
- 持久化:每次 `replaceState()` 写回 electron-store,崩溃/重启后状态不丢

### `.cjs` 与 `.js` 边界

根 `package.json` 设了 `"type": "module"`,所以:
- **`electron/**` 和 `shared/**` 一律 `.cjs`** (CommonJS,主进程 require)
- **`src/**` 一律 `.jsx` / `.js`** (ESM,由 Vite 处理)
- `src/lib/constants.js` 和 `shared/defaults.cjs` 是手动镜像(默认值),改动需要双写

### 浏览器降级

`src/lib/fallbackTimer.js` 实现了与主进程 timer 同构的引擎,数据存 `localStorage`。`src/lib/ipc.js` 在 `!window.api` 时自动走兜底。判断方式:`typeof window !== 'undefined' && !!window.api`。

### IPC 表

主进程暴露给渲染端的全部 API 见 `electron/preload.cjs`,分组:
- `store.{get,set,reset}` — electron-store 读写
- `timer.{start,pause,resume,reset,skip,setMode,setActiveTask,setSessionCount}`
- `notify.test`
- `on.{tick,phaseEnd,stateSync,menuResetData,menuToggleTimer,menuResetCurrent}` — 每个 on 返回 unsubscribe 函数
- `platform` — `process.platform` 字符串

### 全局快捷键与托盘

`electron/ipc/tray.cjs` 注册 `CommandOrControl+Alt+P` 切换开始/暂停,并在托盘菜单提供"显示主窗口 / 重置 / 退出"。`electron/main.cjs` 启用了 `requestSingleInstanceLock` 和 `mainWindow.hide()` (关闭即最小化到托盘)。

### 状态结构

唯一全局 Zustand store:`src/store/pomodoroStore.js`,字段:
```
settings, tasks[], stats.byDay{}/totalFocusSeconds/totalSessions, currentTimer{mode,status,startedAt,pausedAt,remainingSec,durationSec,sessionsCompletedInCycle,activeTaskId}
```
主题单独走 `src/store/themeStore.js`,在 `<html>` 上 toggle `dark` class(`tailwind.config.js` 的 `darkMode: 'class'`)。

## 修改注意事项

- **新增 IPC handler**:必须在 `electron/preload.cjs` 同步暴露,否则渲染端拿不到
- **新增持久化字段**:在 `shared/defaults.cjs` 的 `DEFAULT_STATE` 加默认值,主进程 store 会自动合并;但浏览器模式要同步改 `src/lib/constants.js` 的 `DEFAULT_STATE`
- **改主题色**:只改 `tailwind.config.js` 的 `tomato` 调色板,主色是 `tomato-500 #e63946`
- **改模式顺序 / 长休息节奏**:`electron/ipc/timer.cjs` 的 `nextModeAfter()` 和 `settings.longBreakEvery` 联动
- **打包体积**:`release/` 下 .exe 约 150–180 MB (Electron 通用大小)

## 构建与发布

- electron-builder 配置在 `package.json` 的 `build` 字段,产物走 NSIS 安装器,允许选目录
- 入口:`electron/main.cjs`(见 `"main"`)
- 包含文件白名单:`dist/**`, `electron/**`, `package.json`(`node_modules` 由 electron-builder 自动处理)