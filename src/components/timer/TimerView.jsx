import Card from '../common/Card'
import ProgressRing from './ProgressRing'
import TimerDisplay from './TimerDisplay'
import ModeSwitcher from './ModeSwitcher'
import TimerControls from './TimerControls'
import ActiveTaskBadge from './ActiveTaskBadge'
import { usePomodoroStore } from '../../store/pomodoroStore'
import { ipc } from '../../lib/ipc'
import { MODES } from '../../lib/constants'

export default function TimerView() {
  const mode = usePomodoroStore((s) => s.currentTimer.mode)
  const status = usePomodoroStore((s) => s.currentTimer.status)
  const duration = usePomodoroStore((s) => s.currentTimer.durationSec)
  const liveRemaining = usePomodoroStore((s) => s.liveRemaining)
  const liveProgress = usePomodoroStore((s) => s.liveProgress)
  const sessions = usePomodoroStore((s) => s.currentTimer.sessionsCompletedInCycle)
  const longBreakEvery = usePomodoroStore((s) => s.settings.longBreakEvery)

  const remaining = status === 'running' ? liveRemaining : usePomodoroStore.getState().currentTimer.remainingSec
  const progress = status === 'running' ? liveProgress : 1 - remaining / Math.max(1, duration)

  return (
    <div className="flex flex-col items-center gap-8 py-6">
      <ModeSwitcher mode={mode} status={status} onChange={() => {}} />

      <ProgressRing progress={progress} mode={mode} size={340} stroke={14}>
        <div className="text-xs uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-2">
          {MODES[mode]?.label}
        </div>
        <TimerDisplay seconds={remaining} status={status} />
        <ActiveTaskBadge />
      </ProgressRing>

      <TimerControls
        status={status}
        onStart={() => ipc.timer.start()}
        onPause={() => ipc.timer.pause()}
        onResume={() => ipc.timer.resume()}
        onReset={() => ipc.timer.reset()}
        onSkip={() => ipc.timer.skip()}
      />

      <div className="text-xs text-neutral-400 dark:text-neutral-500">
        本轮已完成 <span className="font-semibold text-neutral-700 dark:text-neutral-300">{sessions}</span> / {longBreakEvery} 个专注
      </div>
    </div>
  )
}
