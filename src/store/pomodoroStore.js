// 全局状态:合并到一个 store 以减少样板
import { create } from 'zustand'
import { DEFAULT_STATE } from '../lib/constants'
import { ipc, isElectron, bindFallback } from '../lib/ipc'

export const usePomodoroStore = create((set, get) => ({
  ...DEFAULT_STATE,
  hydrated: false,
  // 临时:倒计时的实时进度(由 tick 事件推送,不入 electron-store)
  liveRemaining: DEFAULT_STATE.currentTimer.durationSec,
  liveProgress: 0,

  hydrate: async () => {
    if (!isElectron) {
      // 浏览器降级:用 localStorage
      try {
        const raw = localStorage.getItem('pomodoro:state')
        if (raw) {
          const parsed = JSON.parse(raw)
          set({
            settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
            tasks: parsed.tasks || [],
            stats: parsed.stats || { byDay: {}, totalFocusSeconds: 0, totalSessions: 0 },
            currentTimer: { ...DEFAULT_STATE.currentTimer, ...(parsed.currentTimer || {}) },
            hydrated: true,
          })
        } else {
          set({ hydrated: true })
        }
      } catch {
        set({ hydrated: true })
      }
      // 绑定 fallback 上下文
      bindFallback({ get, set })
      return
    }
    const s = await ipc.store.get()
    if (s) set({ ...s, hydrated: true })
  },

  setSettings: async (patch) => {
    const next = { ...get().settings, ...patch }
    set({ settings: next })
    await ipc.store.set({ settings: next })
    if (!isElectron) {
      try {
        const cur = JSON.parse(localStorage.getItem('pomodoro:state') || '{}')
        localStorage.setItem(
          'pomodoro:state',
          JSON.stringify({ ...cur, settings: next }),
        )
      } catch {}
    }
  },

  setTasks: async (tasks) => {
    set({ tasks })
    await ipc.store.set({ tasks })
    if (!isElectron) {
      try {
        const cur = JSON.parse(localStorage.getItem('pomodoro:state') || '{}')
        localStorage.setItem(
          'pomodoro:state',
          JSON.stringify({ ...cur, tasks }),
        )
      } catch {}
    }
  },

  addTask: (task) => {
    const tasks = [
      ...get().tasks,
      {
        id: crypto.randomUUID(),
        title: task.title,
        estimatedPomodoros: task.estimatedPomodoros ?? 1,
        completedPomodoros: 0,
        isDone: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        completedAt: null,
      },
    ]
    get().setTasks(tasks)
  },

  updateTask: (id, patch) => {
    const tasks = get().tasks.map((t) =>
      t.id === id ? { ...t, ...patch, updatedAt: Date.now() } : t,
    )
    get().setTasks(tasks)
  },

  removeTask: (id) => {
    get().setTasks(get().tasks.filter((t) => t.id !== id))
    if (get().currentTimer.activeTaskId === id) {
      ipc.timer.setActiveTask(null)
      set({ currentTimer: { ...get().currentTimer, activeTaskId: null } })
    }
  },

  toggleTaskDone: (id) => {
    const task = get().tasks.find((t) => t.id === id)
    if (!task) return
    get().updateTask(id, { isDone: !task.isDone, completedAt: !task.isDone ? Date.now() : null })
  },

  applyStateSync: (s) => {
    if (!s) return
    set({ ...s, hydrated: true })
  },

  applyTick: ({ remainingSec, progress, status, mode }) => {
    set({
      liveRemaining: remainingSec,
      liveProgress: progress,
      currentTimer: { ...get().currentTimer, status, mode, remainingSec },
    })
  },

  resetAll: async () => {
    if (isElectron) {
      const fresh = await ipc.store.reset()
      set({ ...fresh, liveRemaining: fresh.currentTimer.durationSec, liveProgress: 0 })
    } else {
      localStorage.removeItem('pomodoro:state')
      set({ ...DEFAULT_STATE, hydrated: true })
    }
  },
}))
