// 倒计时引擎:主进程为唯一权威时钟
const { todayKey } = require('./_util.cjs')
const { getStore, replaceState } = require('./store.cjs')
const { DEFAULT_DURATIONS } = require('../../shared/defaults.cjs')

let tickInterval = null
let getMainWindow = null
let onPhaseEndListener = null

function durationForMode(mode, settings) {
  if (mode === 'work') return settings.workDuration
  if (mode === 'shortBreak') return settings.shortBreakDuration
  if (mode === 'longBreak') return settings.longBreakDuration
  return DEFAULT_DURATIONS.workDuration
}

function computeRemaining(t) {
  if (t.status !== 'running' || !t.startedAt) return t.remainingSec
  const elapsed = Math.floor((Date.now() - t.startedAt) / 1000)
  return Math.max(0, t.durationSec - elapsed)
}

function nextModeAfter(currentMode, sessionsCompleted) {
  if (currentMode === 'work') {
    const total = sessionsCompleted + 1
    if (total % 4 === 0) return 'longBreak'
    return 'shortBreak'
  }
  return 'work'
}

function broadcastState(win) {
  if (!win || win.isDestroyed()) return
  const { state } = getStore()
  win.webContents.send('state:sync', state)
}

function broadcastTick(win) {
  if (!win || win.isDestroyed()) return
  const { state } = getStore()
  const t = state.currentTimer
  const remainingSec = computeRemaining(t)
  const progress = t.durationSec > 0 ? 1 - remainingSec / t.durationSec : 0
  win.webContents.send('timer:tick', {
    remainingSec,
    progress,
    status: t.status,
    mode: t.mode,
  })
  // 同步窗口标题
  const modeLabel = { work: 'Focus', shortBreak: 'Short Break', longBreak: 'Long Break' }[t.mode]
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0')
  const ss = String(remainingSec % 60).padStart(2, '0')
  win.setTitle(`${mm}:${ss} · ${modeLabel} · Pomodoro`)
}

function ensureTickLoop(win) {
  if (tickInterval) return
  tickInterval = setInterval(() => {
    const { state } = getStore()
    const t = state.currentTimer
    if (t.status !== 'running') return
    const remaining = computeRemaining(t)
    if (remaining <= 0) {
      handlePhaseEnd(win)
    } else {
      broadcastTick(win)
    }
  }, 1000)
}

function handlePhaseEnd(win) {
  const { state, store } = getStore()
  const t = state.currentTimer
  const mode = t.mode
  const activeTaskId = t.activeTaskId

  // 累计统计
  const day = todayKey()
  const dayStat = state.stats.byDay[day] || {
    workSessions: 0,
    focusSeconds: 0,
    breakSeconds: 0,
    completedTaskIds: [],
  }
  if (mode === 'work') {
    dayStat.workSessions += 1
    dayStat.focusSeconds += t.durationSec
  } else {
    dayStat.breakSeconds += t.durationSec
  }

  let sessionsCompleted = t.sessionsCompletedInCycle
  if (mode === 'work') sessionsCompleted += 1
  // 推进 mode
  const nm = nextModeAfter(mode, sessionsCompleted)
  const settings = state.settings
  const newSessions = nm === 'work' ? 0 : sessionsCompleted
  const newDur = durationForMode(nm, settings)

  // 更新任务计数
  let tasks = state.tasks
  if (mode === 'work' && activeTaskId) {
    tasks = tasks.map((task) =>
      task.id === activeTaskId
        ? { ...task, completedPomodoros: (task.completedPomodoros || 0) + 1, updatedAt: Date.now() }
        : task,
    )
  }

  const nextTimer = {
    mode: nm,
    status: 'idle',
    startedAt: null,
    pausedAt: null,
    remainingSec: newDur,
    durationSec: newDur,
    sessionsCompletedInCycle: newSessions,
    activeTaskId: nm === 'work' ? activeTaskId : null,
  }

  const next = {
    ...state,
    tasks,
    stats: {
      byDay: { ...state.stats.byDay, [day]: dayStat },
      totalFocusSeconds:
        state.stats.totalFocusSeconds + (mode === 'work' ? t.durationSec : 0),
      totalSessions: state.stats.totalSessions + (mode === 'work' ? 1 : 0),
    },
    currentTimer: nextTimer,
  }
  replaceState(next)

  // 通知渲染端 phaseEnd(用于弹通知/声音/Toast)
  win?.webContents.send('timer:phaseEnd', {
    finishedMode: mode,
    nextMode: nm,
    activeTaskId,
    durationSec: t.durationSec,
  })

  // 主进程内部监听器(用于发系统通知等)
  if (typeof onPhaseEndListener === 'function') {
    try {
      onPhaseEndListener({ finishedMode: mode, nextMode: nm, activeTaskId })
    } catch (e) {
      console.error('[timer] onPhaseEnd listener error:', e)
    }
  }

  broadcastState(win)
  broadcastTick(win)

  // 自动开始下一阶段
  if (
    (nm === 'work' && settings.autoStartWork) ||
    (nm !== 'work' && settings.autoStartBreaks)
  ) {
    setTimeout(() => startTimer(win), 800)
  }
}

function startTimer(win) {
  const { state } = getStore()
  const t = state.currentTimer
  const now = Date.now()
  const next = {
    ...state,
    currentTimer: {
      ...t,
      status: 'running',
      startedAt: now,
      pausedAt: null,
      remainingSec: t.remainingSec || t.durationSec,
    },
  }
  replaceState(next)
  ensureTickLoop(win)
  broadcastTick(win)
}

function pauseTimer(win) {
  const { state } = getStore()
  const t = state.currentTimer
  if (t.status !== 'running') return
  const remaining = computeRemaining(t)
  const next = {
    ...state,
    currentTimer: { ...t, status: 'paused', pausedAt: Date.now(), remainingSec: remaining },
  }
  replaceState(next)
  broadcastTick(win)
  broadcastState(win)
}

function resumeTimer(win) {
  const { state } = getStore()
  const t = state.currentTimer
  if (t.status !== 'paused') return
  // 把剩余时间换算成新的 startedAt
  const startedAt = Date.now() - (t.durationSec - t.remainingSec) * 1000
  const next = {
    ...state,
    currentTimer: { ...t, status: 'running', startedAt, pausedAt: null },
  }
  replaceState(next)
  ensureTickLoop(win)
  broadcastTick(win)
}

function resetTimer(win, mode = null) {
  const { state } = getStore()
  const t = state.currentTimer
  const targetMode = mode || t.mode
  const dur = durationForMode(targetMode, state.settings)
  const next = {
    ...state,
    currentTimer: {
      ...t,
      mode: targetMode,
      status: 'idle',
      startedAt: null,
      pausedAt: null,
      remainingSec: dur,
      durationSec: dur,
      activeTaskId: targetMode === 'work' ? t.activeTaskId : null,
    },
  }
  replaceState(next)
  broadcastState(win)
  broadcastTick(win)
}

function skipPhase(win) {
  handlePhaseEnd(win) // 复用 phaseEnd 推进模式
}

function setMode(win, mode) {
  resetTimer(win, mode)
}

function setActiveTask(win, taskId) {
  const { state } = getStore()
  const t = state.currentTimer
  const next = {
    ...state,
    currentTimer: { ...t, activeTaskId: taskId },
  }
  replaceState(next)
  broadcastState(win)
}

function setSessionCount(win, n) {
  const { state } = getStore()
  const t = state.currentTimer
  const next = {
    ...state,
    currentTimer: { ...t, sessionsCompletedInCycle: Math.max(0, Math.floor(n)) },
  }
  replaceState(next)
  broadcastState(win)
}

function register(ipcMain, mainWindowGetter) {
  getMainWindow = mainWindowGetter

  ipcMain.handle('timer:start', () => {
    startTimer(mainWindowGetter())
  })
  ipcMain.handle('timer:pause', () => pauseTimer(mainWindowGetter()))
  ipcMain.handle('timer:resume', () => resumeTimer(mainWindowGetter()))
  ipcMain.handle('timer:reset', () => resetTimer(mainWindowGetter()))
  ipcMain.handle('timer:skip', () => skipPhase(mainWindowGetter()))
  ipcMain.handle('timer:setMode', (_e, mode) => setMode(mainWindowGetter(), mode))
  ipcMain.handle('timer:setActiveTask', (_e, taskId) =>
    setActiveTask(mainWindowGetter(), taskId),
  )
  ipcMain.handle('timer:setSessionCount', (_e, n) =>
    setSessionCount(mainWindowGetter(), n),
  )
}

module.exports = {
  register,
  handlePhaseEnd,
  startTimer,
  pauseTimer,
  resumeTimer,
  resetTimer,
  onPhaseEnd: (fn) => {
    onPhaseEndListener = fn
  },
}
