import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Area,
  AreaChart,
} from 'recharts'
import { usePomodoroStore } from '../../store/pomodoroStore'
import { todayKey } from '../../lib/format'

export default function FocusTrendLine() {
  const stats = usePomodoroStore((s) => s.stats)
  const data = Array.from({ length: 30 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (29 - i))
    const k = todayKey(d)
    const min = Math.round((stats.byDay?.[k]?.focusSeconds || 0) / 60)
    return {
      name: `${d.getMonth() + 1}/${d.getDate()}`,
      value: min,
    }
  })

  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e63946" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#e63946" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" vertical={false} />
          <XAxis
            dataKey="name"
            interval={4}
            tick={{ fontSize: 10, fill: 'currentColor' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: 'currentColor' }}
            axisLine={false}
            tickLine={false}
            label={{
              value: '分钟',
              angle: -90,
              position: 'insideLeft',
              offset: 20,
              style: { fontSize: 10, fill: 'currentColor' },
            }}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 8,
              border: '1px solid rgba(0,0,0,0.06)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              fontSize: 12,
            }}
            formatter={(v) => [`${v} 分钟`, '专注时长']}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#e63946"
            strokeWidth={2}
            fill="url(#focusGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
