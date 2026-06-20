import clsx from 'clsx'
import { usePomodoroStore } from '../../store/pomodoroStore'
import { ipc } from '../../lib/ipc'

export default function TaskItem({ task }) {
  const activeTaskId = usePomodoroStore((s) => s.currentTimer.activeTaskId)
  const toggleTaskDone = usePomodoroStore((s) => s.toggleTaskDone)
  const removeTask = usePomodoroStore((s) => s.removeTask)
  const updateTask = usePomodoroStore((s) => s.updateTask)

  const isActive = activeTaskId === task.id
  const isDone = task.isDone
  const pct = Math.min(
    1,
    (task.completedPomodoros || 0) / Math.max(1, task.estimatedPomodoros || 1),
  )

  return (
    <div
      className={clsx(
        'group p-3 rounded-xl border transition-colors',
        isActive
          ? 'border-tomato-300 bg-tomato-50/50 dark:border-tomato-700 dark:bg-tomato-900/20'
          : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800/50',
        isDone && 'opacity-60',
      )}
    >
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isDone}
          onChange={() => toggleTaskDone(task.id)}
          className="mt-1 w-4 h-4 rounded border-neutral-300 text-tomato-500 focus:ring-tomato-500"
        />
        <div className="flex-1 min-w-0">
          <div
            className={clsx(
              'text-sm font-medium truncate',
              isDone && 'line-through text-neutral-400',
            )}
            onDoubleClick={() => {
              const t = prompt('编辑任务', task.title)
              if (t && t.trim()) updateTask(task.id, { title: t.trim() })
            }}
            title="双击编辑"
          >
            {task.title}
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-tomato-500 transition-all"
                style={{ width: `${pct * 100}%` }}
              />
            </div>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              {task.completedPomodoros || 0}/{task.estimatedPomodoros || 1}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => ipc.timer.setActiveTask(isActive ? null : task.id)}
            className={clsx(
              'px-2 py-1 text-xs rounded-md',
              isActive
                ? 'bg-tomato-500 text-white'
                : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-700',
            )}
            title={isActive ? '取消关联' : '设为本次专注'}
          >
            {isActive ? '✓ 已关联' : '关联'}
          </button>
          <button
            onClick={() => {
              if (confirm(`删除任务 "${task.title}"?`)) removeTask(task.id)
            }}
            className="px-2 py-1 text-xs rounded-md text-neutral-500 hover:bg-tomato-100 hover:text-tomato-600 dark:hover:bg-tomato-900/30"
            title="删除"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  )
}
