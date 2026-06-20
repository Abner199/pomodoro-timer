import { formatMMSS } from '../../lib/format'

export default function TimerDisplay({ seconds, status }) {
  const isRunning = status === 'running'
  return (
    <div
      className={`tabular-nums font-display font-bold tracking-tight text-7xl md:text-8xl select-none ${
        isRunning ? 'animate-pulse-soft' : ''
      }`}
    >
      {formatMMSS(seconds)}
    </div>
  )
}
