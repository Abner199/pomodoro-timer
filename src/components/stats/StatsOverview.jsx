import { usePomodoroStore } from '../../store/pomodoroStore'
import { formatHM } from '../../lib/format'
import { todayKey } from '../../lib/format'

export default function StatsOverview() {
  const stats = usePomodoroStore((s) => s.stats)
  const today = stats.byDay?.[todayKey()] || { workSessions: 0, focusSeconds: 0 }

  // 本周(过去 7 天)
  const weekKeys = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return todayKey(d)
  })
  const weekSessions = weekKeys.reduce(
    (sum, k) => sum + (stats.byDay?.[k]?.workSessions || 0),
    0,
  )
  const weekFocus = weekKeys.reduce(
    (sum, k) => sum + (stats.byDay?.[k]?.focusSeconds || 0),
    0,
  )

  const cards = [
    { label: '今日番茄', value: today.workSessions, unit: '个', color: 'tomato' },
    {
      label: '今日专注',
      value: formatHM(today.focusSeconds),
      unit: '',
      color: 'emerald',
    },
    { label: '本周番茄', value: weekSessions, unit: '个', color: 'sky' },
    {
      label: '本周专注',
      value: formatHM(weekFocus),
      unit: '',
      color: 'amber',
    },
  ]

  const colorMap = {
    tomato: 'bg-tomato-50 text-tomato-600 dark:bg-tomato-900/20 dark:text-tomato-300',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-300',
    sky: 'bg-sky-50 text-sky-600 dark:bg-sky-900/20 dark:text-sky-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-300',
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((c) => (
        <div
          key={c.label}
          className={`rounded-2xl p-4 ${colorMap[c.color]}`}
        >
          <div className="text-xs font-medium opacity-80">{c.label}</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-2xl font-bold tabular-nums">{c.value}</span>
            {c.unit && <span className="text-sm">{c.unit}</span>}
          </div>
        </div>
      ))}
    </div>
  )
}
