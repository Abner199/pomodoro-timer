// 托盘 + 全局快捷键
const { Tray, Menu, nativeImage, app } = require('electron')
const path = require('path')

let tray = null
let toggleHandler = null
let showHandler = null
let quitHandler = null
let isQuitting = false

function buildIcon() {
  // 用 1x1 透明图标占位,实际项目应有 icon.png
  // 这里画一个简单的红色方块作为托盘图标
  const img = nativeImage.createFromBuffer(Buffer.from([]))
  return img.isEmpty() ? nativeImage.createEmpty() : img
}

function register({ app, BrowserWindow, globalShortcut, getMainWindow }) {
  // 托盘
  try {
    const iconPath = path.join(__dirname, '..', 'assets', 'icon.png')
    let image
    try {
      image = nativeImage.createFromPath(iconPath)
      if (image.isEmpty()) image = nativeImage.createEmpty()
    } catch (e) {
      image = nativeImage.createEmpty()
    }
    tray = new Tray(image)
    tray.setToolTip('Pomodoro')

    const ctx = {
      get status() {
        try {
          const t = getMainWindow()?.webContents
          return t ? 'running' : 'idle'
        } catch {
          return 'idle'
        }
      },
    }
    const refresh = () => {
      const menu = Menu.buildFromTemplate([
        {
          label: '显示主窗口',
          click: () => {
            const w = getMainWindow()
            if (w) {
              if (w.isMinimized()) w.restore()
              w.show()
              w.focus()
            }
          },
        },
        { type: 'separator' },
        {
          label: '开始 / 暂停',
          click: () => toggleHandler && toggleHandler(),
        },
        {
          label: '重置当前阶段',
          click: () => {
            const w = getMainWindow()
            if (w) w.webContents.send('menu:reset-current')
          },
        },
        { type: 'separator' },
        {
          label: '退出',
          click: () => {
            isQuitting = true
            app.quit()
          },
        },
      ])
      tray.setContextMenu(menu)
    }
    refresh()
    tray.on('click', () => {
      const w = getMainWindow()
      if (w) {
        if (w.isVisible()) w.hide()
        else {
          w.show()
          w.focus()
        }
      }
    })
  } catch (e) {
    console.warn('[tray] init failed:', e)
  }

  // 全局快捷键
  try {
    const ok = globalShortcut.register('CommandOrControl+Alt+P', () => {
      if (toggleHandler) toggleHandler()
    })
    if (!ok) console.warn('[shortcut] Ctrl+Alt+P registration failed')
  } catch (e) {
    console.warn('[shortcut] error:', e)
  }

  app.on('will-quit', () => {
    globalShortcut.unregisterAll()
  })
}

function setToggleHandler(fn) {
  toggleHandler = fn
}

module.exports = { register, setToggleHandler, isQuitting: () => isQuitting }
