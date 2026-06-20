import clsx from 'clsx'
import { MODES } from '../../lib/constants'
import { ipc } from '../../lib/ipc'

export default function ModeSwitcher({ mode, status, onChange }) {
  const disabled = status === 'running'
  return (
    <div className="inline-flex bg-neutral-100 dark:bg-neutral-800 rounded-full p-1 gap-1">
      {Object.values(MODES).map((m) => (
        <button
          key={m.key}
          disabled={disabled}
          onClick={() => {
            onChange?.(m.key)
            ipc.timer.setMode(m.key)
          }}
          className={clsx(
            'px-4 py-1.5 text-sm rounded-full font-medium transition-colors',
            mode === m.key
              ? 'bg-white dark:bg-neutral-700 text-tomato-600 dark:text-tomato-300 shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100',
            disabled && 'opacity-50 cursor-not-allowed',
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}
