// Electron 主进程入口
const { app, BrowserWindow, ipcMain, shell, Menu, globalShortcut } = require('electron')
const path = require('path')

const isDev = process.env.NODE_ENV === 'development'

// 单实例锁
const gotTheLock = app.requestSingleInstanceLock()
if (!gotTheLock) {
  app.quit()
  process.exit(0)
}

let mainWindow = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 740,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#fafafa',
    title: 'Pomodoro',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // preload 中需要 require electron
    },
  })

  // 加载页面
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.on('close', (e) => {
    // 默认最小化到托盘而不是退出
    if (!global.__pomodoroIsQuitting) {
      e.preventDefault()
      mainWindow.hide()
    }
  })

  // 外部链接走系统浏览器
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  return mainWindow
}

function buildMenu() {
  const isMac = process.platform === 'darwin'
  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    {
      label: '文件',
      submenu: [
        {
          label: '重置所有数据',
          click: () => mainWindow?.webContents.send('menu:reset-data'),
        },
        { type: 'separator' },
        isMac ? { role: 'close' } : { role: 'quit', label: '退出' },
      ],
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectAll', label: '全选' },
      ],
    },
    {
      label: '视图',
      submenu: [
        { role: 'reload', label: '重新加载' },
        { role: 'toggleDevTools', label: '开发者工具' },
        { type: 'separator' },
        { role: 'resetZoom', label: '重置缩放' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '全屏' },
      ],
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于',
          click: () => {
            const { dialog } = require('electron')
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '关于 Pomodoro',
              message: 'Pomodoro 番茄钟',
              detail: '一个简洁高效的桌面番茄钟。\n版本 0.1.0',
            })
          },
        },
      ],
    },
  ]
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

app.whenReady().then(() => {
  // 注册 IPC(由 ./ipc/* 模块自行注册)
  const storeIpc = require('./ipc/store.cjs')
  const timerIpc = require('./ipc/timer.cjs')
  const notifyIpc = require('./ipc/notify.cjs')
  const trayIpc = require('./ipc/tray.cjs')
  const { showPhaseNotification } = notifyIpc

  storeIpc.register(ipcMain)
  timerIpc.register(ipcMain, () => mainWindow)
  notifyIpc.register(ipcMain, () => mainWindow)
  trayIpc.register({
    app,
    BrowserWindow,
    globalShortcut,
    getMainWindow: () => mainWindow,
  })

  // 把托盘的"开始/暂停"动作桥到渲染端
  trayIpc.setToggleHandler(() => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('menu:toggle-timer')
    }
  })

  // phaseEnd 时主进程也发系统通知
  // 让 timer engine 在 phaseEnd 时调用这里
  timerIpc.onPhaseEnd(({ finishedMode, nextMode }) => {
    const { state } = storeIpc.getStore()
    if (state.settings.notificationsEnabled) {
      showPhaseNotification({ finishedMode, nextMode })
    }
    if (mainWindow && !mainWindow.isDestroyed()) {
      try {
        mainWindow.flashFrame(true)
        setTimeout(() => mainWindow.flashFrame(false), 4000)
      } catch {}
    }
  })

  createWindow()
  buildMenu()

  // 第二个实例启动时,唤醒已有窗口
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      mainWindow.focus()
    }
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Windows: 默认不退出,依靠托盘常驻
    // 这里保留 process.exit 路径以备 menu 触发 __pomodoroIsQuitting
  }
})

app.on('before-quit', () => {
  global.__pomodoroIsQuitting = true
})
