import { useState } from 'react'
import Button from '../common/Button'
import { usePomodoroStore } from '../../store/pomodoroStore'

export default function TaskForm() {
  const [title, setTitle] = useState('')
  const [estimate, setEstimate] = useState(1)
  const addTask = usePomodoroStore((s) => s.addTask)

  const submit = (e) => {
    e.preventDefault()
    const t = title.trim()
    if (!t) return
    addTask({ title: t, estimatedPomodoros: Math.max(1, Number(estimate) || 1) })
    setTitle('')
    setEstimate(1)
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="添加一个任务,例如:写完需求文档..."
        className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-tomato-500/40 focus:border-tomato-500"
      />
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setEstimate((n) => Math.max(1, n - 1))}
          className="w-8 h-8 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700"
        >
          −
        </button>
        <div className="w-10 text-center text-sm tabular-nums">
          🍅×{estimate}
        </div>
        <button
          type="button"
          onClick={() => setEstimate((n) => Math.min(20, n + 1))}
          className="w-8 h-8 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700"
        >
          +
        </button>
      </div>
      <Button type="submit" size="md">
        添加
      </Button>
    </form>
  )
}
