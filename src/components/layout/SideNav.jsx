import clsx from 'clsx'

const items = [
  { key: 'timer', label: '计时', icon: '⏱' },
  { key: 'tasks', label: '任务', icon: '☑' },
  { key: 'stats', label: '统计', icon: '📊' },
  { key: 'settings', label: '设置', icon: '⚙' },
]

export default function SideNav({ active, onChange }) {
  return (
    <nav className="flex flex-col gap-1 p-3">
      {items.map((it) => (
        <button
          key={it.key}
          onClick={() => onChange(it.key)}
          className={clsx(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left',
            active === it.key
              ? 'bg-tomato-50 text-tomato-600 dark:bg-tomato-900/30 dark:text-tomato-300'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800',
          )}
        >
          <span className="text-lg">{it.icon}</span>
          {it.label}
        </button>
      ))}
    </nav>
  )
}
