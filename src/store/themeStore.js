// 主题切换(深色模式)
import { create } from 'zustand'
import { usePomodoroStore } from './pomodoroStore'

export const useThemeStore = create(() => ({
  apply: (theme) => {
    if (typeof document === 'undefined') return
    if (theme === 'dark') document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
    try {
      localStorage.setItem('pomodoro:theme', theme)
    } catch {}
  },
}))

// 同步 settings.theme 变化到 <html> class
export function bindThemeToSettings() {
  const apply = useThemeStore.getState().apply
  return usePomodoroStore.subscribe((s, prev) => {
    if (s.settings?.theme !== prev?.settings?.theme) {
      apply(s.settings?.theme)
    }
  })
}
