// 浏览器环境下的兜底计时引擎(当 Electron 不可用时)
// 模拟 main process 的行为:状态机 + 1s tick + 模式切换 + 统计累计
import { DEFAULT_DURATIONS } from './constants'
import { todayKey } from './format'

let tickInterval = null
let listeners = { tick: [], phaseEnd: [], stateSync: [] }

function emit(evt, payload) {
  (listeners[evt] || []).forEach((cb) => {
    try {
      cb(payload)
    } catch (e) {
      console.error(e)
    }
  })
}

function durationForMode(mode, settings) {
  if (mode === 'work') return settings.workDuration
  if (mode === 'shortBreak') return settings.shortBreakDuration
  if (mode === 'longBreak') return settings.longBreakDuration
  return DEFAULT_DURATIONS.workDuration
}

function nextModeAfter(currentMode, sessionsCompleted) {
  if (currentMode === 'work') {
    const total = sessionsCompleted + 1
    if (total % 4 === 0) return 'longBreak'
    return 'shortBreak'
  }
  return 'work'
}

function ensureTickLoop(getState, setState) {
  if (tickInterval) return
  tickInterval = setInterval(() => {
    const t = getState().currentTimer
    if (t.status !== 'running') return
    const elapsed = Math.floor((Date.now() - t.startedAt) / 1000)
    const remaining = Math.max(0, t.durationSec - elapsed)
    const progress = t.durationSec > 0 ? 1 - remaining / t.durationSec : 0
    if (remaining <= 0) {
      phaseEnd(getState, setState)
    } else {
      emit('tick', { remainingSec: remaining, progress, status: 'running', mode: t.mode })
      setState({ liveRemaining: remaining, liveProgress: progress })
    }
  }, 1000)
}

function phaseEnd(getState, setState) {
  const s = getState()
  const t = s.currentTimer
  const mode = t.mode
  const activeTaskId = t.activeTaskId
  const day = todayKey()
  const dayStat = s.stats.byDay[day] || {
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
  const nm = nextModeAfter(mode, sessionsCompleted)
  const newSessions = nm === 'work' ? 0 : sessionsCompleted
  const newDur = durationForMode(nm, s.settings)
  let tasks = s.tasks
  if (mode === 'work' && activeTaskId) {
    tasks = tasks.map((task) =>
      task.id === activeTaskId
        ? {
            ...task,
            completedPomodoros: (task.completedPomodoros || 0) + 1,
            updatedAt: Date.now(),
          }
        : task,
    )
  }
  const next = {
    ...s,
    tasks,
    stats: {
      byDay: { ...s.stats.byDay, [day]: dayStat },
      totalFocusSeconds: s.stats.totalFocusSeconds + (mode === 'work' ? t.durationSec : 0),
      totalSessions: s.stats.totalSessions + (mode === 'work' ? 1 : 0),
    },
    currentTimer: {
      mode: nm,
      status: 'idle',
      startedAt: null,
      pausedAt: null,
      remainingSec: newDur,
      durationSec: newDur,
      sessionsCompletedInCycle: newSessions,
      activeTaskId: nm === 'work' ? activeTaskId : null,
    },
  }
  setState(next)
  persistToLocalStorage(next)
  emit('phaseEnd', { finishedMode: mode, nextMode: nm, activeTaskId, durationSec: t.durationSec })
  emit('stateSync', next)
  // 自动开始
  if ((nm === 'work' && next.settings.autoStartWork) || (nm !== 'work' && next.settings.autoStartBreaks)) {
    setTimeout(() => start(getState, setState), 800)
  }
}

function persistToLocalStorage(state) {
  try {
    localStorage.setItem(
      'pomodoro:state',
      JSON.stringify({
        settings: state.settings,
        tasks: state.tasks,
        stats: state.stats,
        currentTimer: state.currentTimer,
      }),
    )
  } catch {}
}

function start(getState, setState) {
  const t = getState().currentTimer
  const next = {
    ...getState(),
    currentTimer: {
      ...t,
      status: 'running',
      startedAt: Date.now(),
      pausedAt: null,
      remainingSec: t.remainingSec || t.durationSec,
    },
  }
  setState(next)
  persistToLocalStorage(next)
  ensureTickLoop(getState, setState)
  const elapsed = 0
  emit('tick', {
    remainingSec: next.currentTimer.remainingSec,
    progress: 0,
    status: 'running',
    mode: t.mode,
  })
}

function pause(getState, setState) {
  const t = getState().currentTimer
  if (t.status !== 'running') return
  const elapsed = Math.floor((Date.now() - t.startedAt) / 1000)
  const remaining = Math.max(0, t.durationSec - elapsed)
  const next = {
    ...getState(),
    currentTimer: { ...t, status: 'paused', pausedAt: Date.now(), remainingSec: remaining },
  }
  setState(next)
  persistToLocalStorage(next)
  emit('tick', { remainingSec: remaining, progress: 1 - remaining / t.durationSec, status: 'paused', mode: t.mode })
}

function resume(getState, setState) {
  const t = getState().currentTimer
  if (t.status !== 'paused') return
  const startedAt = Date.now() - (t.durationSec - t.remainingSec) * 1000
  const next = {
    ...getState(),
    currentTimer: { ...t, status: 'running', startedAt, pausedAt: null },
  }
  setState(next)
  persistToLocalStorage(next)
  ensureTickLoop(getState, setState)
}

function reset(getState, setState, mode = null) {
  const s = getState()
  const t = s.currentTimer
  const targetMode = mode || t.mode
  const dur = durationForMode(targetMode, s.settings)
  const next = {
    ...s,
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
  setState(next)
  persistToLocalStorage(next)
  emit('stateSync', next)
}

function skip(getState, setState) {
  phaseEnd(getState, setState)
}

function setMode(getState, setState, mode) {
  reset(getState, setState, mode)
}

function setActiveTask(getState, setState, taskId) {
  const s = getState()
  const t = s.currentTimer
  const next = {
    ...s,
    currentTimer: { ...t, activeTaskId: taskId },
  }
  setState(next)
  persistToLocalStorage(next)
}

// 暴露给 ipc.js 调用
export const fallback = {
  start,
  pause,
  resume,
  reset,
  skip,
  setMode,
  setActiveTask,
  on: (evt, cb) => {
    listeners[evt] = listeners[evt] || []
    listeners[evt].push(cb)
    return () => {
      listeners[evt] = listeners[evt].filter((f) => f !== cb)
    }
  },
}
