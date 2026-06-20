// 主进程和渲染端共享的默认值
const DEFAULT_DURATIONS = {
  workDuration: 25 * 60,
  shortBreakDuration: 5 * 60,
  longBreakDuration: 15 * 60,
  longBreakEvery: 4,
}

const DEFAULT_SETTINGS = {
  ...DEFAULT_DURATIONS,
  autoStartBreaks: false,
  autoStartWork: false,
  soundEnabled: true,
  soundVolume: 0.7,
  notificationsEnabled: true,
  theme: 'light',
}

const DEFAULT_TIMER = {
  mode: 'work',
  status: 'idle',
  startedAt: null,
  pausedAt: null,
  remainingSec: DEFAULT_DURATIONS.workDuration,
  durationSec: DEFAULT_DURATIONS.workDuration,
  sessionsCompletedInCycle: 0,
  activeTaskId: null,
}

const DEFAULT_STATE = {
  schemaVersion: 1,
  settings: DEFAULT_SETTINGS,
  tasks: [],
  stats: { byDay: {}, totalFocusSeconds: 0, totalSessions: 0 },
  currentTimer: DEFAULT_TIMER,
}

module.exports = { DEFAULT_DURATIONS, DEFAULT_SETTINGS, DEFAULT_TIMER, DEFAULT_STATE }
