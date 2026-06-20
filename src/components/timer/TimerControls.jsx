import Button from '../common/Button'
import { ipc } from '../../lib/ipc'

export default function TimerControls({ status, onStart, onPause, onResume, onReset, onSkip }) {
  const isIdle = status === 'idle'
  const isRunning = status === 'running'
  const isPaused = status === 'paused'

  return (
    <div className="flex items-center justify-center gap-3">
      {isIdle && (
        <Button size="xl" onClick={onStart} aria-label="开始">
          <PlayIcon /> 开始
        </Button>
      )}
      {isRunning && (
        <Button size="xl" variant="secondary" onClick={onPause} aria-label="暂停">
          <PauseIcon /> 暂停
        </Button>
      )}
      {isPaused && (
        <Button size="xl" onClick={onResume} aria-label="继续">
          <PlayIcon /> 继续
        </Button>
      )}
      <Button
        size="lg"
        variant="ghost"
        onClick={onReset}
        aria-label="重置"
        title="重置当前阶段"
      >
        <ResetIcon /> 重置
      </Button>
      <Button
        size="lg"
        variant="ghost"
        onClick={onSkip}
        aria-label="跳过"
        title="跳到下一阶段"
      >
        <SkipIcon /> 跳过
      </Button>
    </div>
  )
}

const PlayIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z" />
  </svg>
)
const PauseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
  </svg>
)
const ResetIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
)
const SkipIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M5 5l10 7-10 7zM17 5h2v14h-2z" />
  </svg>
)
