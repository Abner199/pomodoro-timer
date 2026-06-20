import { useEffect, useRef } from 'react'
import AppShell from './components/layout/AppShell'
import { usePomodoroStore } from './store/pomodoroStore'
import { useThemeStore, bindThemeToSettings } from './store/themeStore'
import { ipc, isElectron } from './lib/ipc'

// 内置的简短提示音(用 WebAudio 合成,不依赖外部 mp3)
let audioCtx = null
function playBeep(kind = 'work') {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    const ctx = audioCtx
    const now = ctx.currentTime
    const freqs = kind === 'work' ? [880, 660] : [660, 880]
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = f
      gain.gain.setValueAtTime(0.0001, now + i * 0.18)
      gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.18 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.18 + 0.4)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now + i * 0.18)
      osc.stop(now + i * 0.18 + 0.42)
    })
  } catch (e) {
    console.warn('[sound] failed:', e)
  }
}

export default function App() {
  const hydrated = usePomodoroStore((s) => s.hydrated)
  const hydrate = usePomodoroStore((s) => s.hydrate)
  const applyStateSync = usePomodoroStore((s) => s.applyStateSync)
  const applyTick = usePomodoroStore((s) => s.applyTick)
  const resetAll = usePomodoroStore((s) => s.resetAll)
  const settings = usePomodoroStore((s) => s.settings)
  const audioUnlockedRef = useRef(false)

  // 初次加载
  useEffect(() => {
    hydrate()
  }, [hydrate])

  // 主题同步
  useEffect(() => {
    const apply = useThemeStore.getState().apply
    apply(settings.theme)
    const unsub = bindThemeToSettings()
    return unsub
  }, [settings.theme])

  // IPC 事件订阅
  useEffect(() => {
    if (!isElectron) return
    const u1 = ipc.on.stateSync((state) => applyStateSync(state))
    const u2 = ipc.on.tick((payload) => applyTick(payload))
    const u3 = ipc.on.phaseEnd(({ finishedMode }) => {
      if (settings.soundEnabled) playBeep(finishedMode)
    })
    const u4 = ipc.on.menuResetData(() => {
      if (confirm('确定要重置所有数据吗?此操作不可恢复。')) resetAll()
    })
    const u5 = ipc.on.menuToggleTimer(() => {
      const status = usePomodoroStore.getState().currentTimer.status
      if (status === 'running') ipc.timer.pause()
      else if (status === 'paused') ipc.timer.resume()
      else ipc.timer.start()
    })
    const u6 = ipc.on.menuResetCurrent(() => ipc.timer.reset())
    return () => {
      u1 && u1()
      u2 && u2()
      u3 && u3()
      u4 && u4()
      u5 && u5()
      u6 && u6()
    }
  }, [applyStateSync, applyTick, settings.soundEnabled, resetAll])

  // 用户首次交互后解锁 AudioContext
  useEffect(() => {
    const unlock = () => {
      if (audioUnlockedRef.current) return
      try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)()
        if (audioCtx.state === 'suspended') audioCtx.resume()
        audioUnlockedRef.current = true
      } catch {}
    }
    window.addEventListener('click', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('click', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  if (!hydrated) {
    return (
      <div className="h-full flex items-center justify-center text-neutral-400">
        加载中...
      </div>
    )
  }

  return <AppShell />
}
