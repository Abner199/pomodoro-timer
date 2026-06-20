import { MODES } from '../../lib/constants'

const colorMap = {
  tomato: { ring: 'stroke-tomato-500', text: 'text-tomato-500' },
  emerald: { ring: 'stroke-emerald-500', text: 'text-emerald-500' },
  sky: { ring: 'stroke-sky-500', text: 'text-sky-500' },
}

export default function ProgressRing({
  progress = 0,
  mode = 'work',
  size = 320,
  stroke = 14,
  children,
}) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - Math.max(0, Math.min(1, progress)))
  const colors = colorMap[MODES[mode]?.color] || colorMap.tomato
  const cx = size / 2
  const cy = size / 2

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90 absolute inset-0">
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          strokeWidth={stroke}
          className="stroke-neutral-200 dark:stroke-neutral-700 fill-none"
        />
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`${colors.ring} fill-none transition-[stroke-dashoffset] duration-500`}
        />
      </svg>
      <div className="relative z-10 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  )
}
