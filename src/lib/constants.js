// 默认时长(秒)
export const DEFAULT_DURATIONS = {
  workDuration: 25 * 60,
  shortBreakDuration: 5 * 60,
  longBreakDuration: 15 * 60,
  longBreakEvery: 4,
}

export const MODES = {
  work: { key: 'work', label: '专注', labelEn: 'Focus', color: 'tomato' },
  shortBreak: {
    key: 'shortBreak',
    label: '短休息',
    labelEn: 'Short Break',
    color: 'emerald',
  },
  longBreak: { key: 'longBreak', label: '长休息', labelEn: 'Long Break', color: 'sky' },
}

export const DEFAULT_SETTINGS = {
  ...DEFAULT_DURATIONS,
  autoStartBreaks: false,
  autoStartWork: false,
  soundEnabled: true,
  soundVolume: 0.7,
  notificationsEnabled: true,
  theme: 'light',
}

export const DEFAULT_TIMER = {
  mode: 'work',
  status: 'idle',
  startedAt: null,
  pausedAt: null,
  remainingSec: DEFAULT_DURATIONS.workDuration,
  durationSec: DEFAULT_DURATIONS.workDuration,
  sessionsCompletedInCycle: 0,
  activeTaskId: null,
}

export const DEFAULT_STATE = {
  schemaVersion: 1,
  settings: DEFAULT_SETTINGS,
  tasks: [],
  stats: { byDay: {}, totalFocusSeconds: 0, totalSessions: 0 },
  currentTimer: DEFAULT_TIMER,
}
