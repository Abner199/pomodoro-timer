import { useState, useMemo } from 'react'
import TaskItem from './TaskItem'
import clsx from 'clsx'
import { usePomodoroStore } from '../../store/pomodoroStore'

const filters = [
  { key: 'all', label: '全部' },
  { key: 'active', label: '进行中' },
  { key: 'done', label: '已完成' },
]

export default function TaskList() {
  const tasks = usePomodoroStore((s) => s.tasks)
  const [filter, setFilter] = useState('all')

  const filtered = useMemo(() => {
    if (filter === 'active') return tasks.filter((t) => !t.isDone)
    if (filter === 'done') return tasks.filter((t) => t.isDone)
    return tasks
  }, [tasks, filter])

  if (tasks.length === 0) {
    return (
      <div className="text-center py-10 text-sm text-neutral-400 dark:text-neutral-500">
        还没有任务,在上方输入框添加一个吧
      </div>
    )
  }

  return (
    <div>
      <div className="flex gap-1 mb-3 text-xs">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={clsx(
              'px-3 py-1 rounded-full font-medium transition-colors',
              filter === f.key
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800',
            )}
          >
            {f.label}
            {f.key === 'active' && ` (${tasks.filter((t) => !t.isDone).length})`}
            {f.key === 'done' && ` (${tasks.filter((t) => t.isDone).length})`}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {filtered.map((t) => (
          <TaskItem key={t.id} task={t} />
        ))}
      </div>
    </div>
  )
}
