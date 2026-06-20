// 系统通知
const { Notification, nativeImage } = require('electron')
const path = require('path')

function register(ipcMain, getMainWindow) {
  ipcMain.handle('notify:test', () => {
    try {
      const n = new Notification({
        title: 'Pomodoro',
        body: '这是一条测试通知 🎉',
        silent: true,
      })
      n.show()
      return { ok: true }
    } catch (e) {
      return { ok: false, error: String(e) }
    }
  })
}

function showPhaseNotification({ finishedMode, nextMode }) {
  try {
    const isWorkEnd = finishedMode === 'work'
    const isLongBreak = nextMode === 'longBreak'
    const title = isWorkEnd ? '专注完成!' : '休息结束!'
    const body = isWorkEnd
      ? isLongBreak
        ? '干得漂亮!该来个长休息了 🍵'
        : '可以短暂休息一下 ☕'
      : '回到专注吧 🔥'
    const n = new Notification({ title, body, silent: true })
    n.show()
  } catch (e) {
    console.error('[notify] failed:', e)
  }
}

module.exports = { register, showPhaseNotification }
