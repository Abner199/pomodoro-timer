import clsx from 'clsx'
import { usePomodoroStore } from '../../store/pomodoroStore'
import { ipc } from '../../lib/ipc'

export default function ActiveTaskBadge() {
  const activeTaskId = usePomodoroStore((s) => s.currentTimer.activeTaskId)
  const tasks = usePomodoroStore((s) => s.tasks)
  const mode = usePomodoroStore((s) => s.currentTimer.mode)
  const active = tasks.find((t) => t.id === activeTaskId)

  if (mode !== 'work') {
    return (
      <div className="text-sm text-neutral-400 dark:text-neutral-500">
        休息时间 — 放松一下吧 ☕
      </div>
    )
  }
  if (!active) {
    return (
      <div className="text-sm text-neutral-400 dark:text-neutral-500">
        从左侧任务列表选一个来关联本次专注
      </div>
    )
  }
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-tomato-50 dark:bg-tomato-900/20 text-tomato-700 dark:text-tomato-300 text-sm">
      <span className="w-1.5 h-1.5 rounded-full bg-tomato-500 animate-pulse-soft" />
      <span className="truncate max-w-[280px]">{active.title}</span>
      <span className="text-xs text-tomato-500/80">
        {active.completedPomodoros}/{active.estimatedPomodoros}
      </span>
    </div>
  )
}
