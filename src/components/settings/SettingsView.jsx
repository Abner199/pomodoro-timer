import Card from '../common/Card'
import Button from '../common/Button'
import { usePomodoroStore } from '../../store/pomodoroStore'
import { ipc } from '../../lib/ipc'
import { useState } from 'react'

const NumberField = ({ label, value, onChange, suffix = '分钟', min = 1, max = 120 }) => (
  <div className="flex items-center justify-between py-2">
    <span className="text-sm text-neutral-700 dark:text-neutral-300">{label}</span>
    <div className="flex items-center gap-2">
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        className="w-7 h-7 rounded-md bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700"
      >
        −
      </button>
      <div className="w-16 text-center text-sm tabular-nums">
        {value} <span className="text-xs text-neutral-400">{suffix}</span>
      </div>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        className="w-7 h-7 rounded-md bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700"
      >
        +
      </button>
    </div>
  </div>
)

const Toggle = ({ label, description, checked, onChange }) => (
  <div className="flex items-start justify-between py-3 gap-4">
    <div className="flex-1 min-w-0">
      <div className="text-sm text-neutral-700 dark:text-neutral-300">{label}</div>
      {description && (
        <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
          {description}
        </div>
      )}
    </div>
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-6 rounded-full transition-colors flex-shrink-0 ${
        checked ? 'bg-tomato-500' : 'bg-neutral-300 dark:bg-neutral-700'
      }`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-[18px]' : 'translate-x-0.5'
        }`}
      />
    </button>
  </div>
)

export default function SettingsView() {
  const settings = usePomodoroStore((s) => s.settings)
  const setSettings = usePomodoroStore((s) => s.setSettings)
  const resetAll = usePomodoroStore((s) => s.resetAll)
  const [testStatus, setTestStatus] = useState(null)

  const onTestNotify = async () => {
    const r = await ipc.notify.test()
    setTestStatus(r?.ok ? '已发送测试通知' : '发送失败:' + (r?.error || ''))
    setTimeout(() => setTestStatus(null), 2500)
  }

  return (
    <div className="space-y-5">
      <Card>
        <h2 className="text-lg font-semibold mb-3">时长设置</h2>
        <div className="divide-y divide-neutral-100 dark:divide-neutral-700">
          <NumberField
            label="专注时长"
            value={Math.round(settings.workDuration / 60)}
            onChange={(v) => setSettings({ workDuration: v * 60 })}
            min={1}
            max={120}
          />
          <NumberField
            label="短休息时长"
            value={Math.round(settings.shortBreakDuration / 60)}
            onChange={(v) => setSettings({ shortBreakDuration: v * 60 })}
            min={1}
            max={60}
          />
          <NumberField
            label="长休息时长"
            value={Math.round(settings.longBreakDuration / 60)}
            onChange={(v) => setSettings({ longBreakDuration: v * 60 })}
            min={1}
            max={60}
          />
          <NumberField
            label="多少个专注后长休息"
            value={settings.longBreakEvery}
            onChange={(v) => setSettings({ longBreakEvery: v })}
            suffix="个"
            min={2}
            max={10}
          />
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-3">自动化</h2>
        <div className="divide-y divide-neutral-100 dark:divide-neutral-700">
          <Toggle
            label="休息结束后自动开始下一轮专注"
            description="无需手动点击,适合连续工作流"
            checked={settings.autoStartBreaks}
            onChange={(v) => setSettings({ autoStartBreaks: v })}
          />
          <Toggle
            label="专注结束后自动开始休息"
            description="连续模式,让节奏顺畅"
            checked={settings.autoStartWork}
            onChange={(v) => setSettings({ autoStartWork: v })}
          />
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-3">提醒</h2>
        <div className="divide-y divide-neutral-100 dark:divide-neutral-700">
          <Toggle
            label="系统通知"
            description="一个阶段结束时弹窗提醒"
            checked={settings.notificationsEnabled}
            onChange={(v) => setSettings({ notificationsEnabled: v })}
          />
          <Toggle
            label="声音提醒"
            description="播放提示音"
            checked={settings.soundEnabled}
            onChange={(v) => setSettings({ soundEnabled: v })}
          />
          <div className="pt-3">
            <Button variant="outline" size="sm" onClick={onTestNotify}>
              发送测试通知
            </Button>
            {testStatus && (
              <span className="ml-3 text-xs text-neutral-500">{testStatus}</span>
            )}
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-3">外观</h2>
        <div className="flex gap-2">
          {['light', 'dark'].map((t) => (
            <button
              key={t}
              onClick={() => setSettings({ theme: t })}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                settings.theme === t
                  ? 'border-tomato-500 text-tomato-600 bg-tomato-50 dark:bg-tomato-900/20'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {t === 'light' ? '☀ 浅色' : '🌙 深色'}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-3 text-tomato-600">危险操作</h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-3">
          重置将清空所有任务、统计和设置,不可恢复。
        </p>
        <Button
          variant="danger"
          size="sm"
          onClick={() => {
            if (confirm('确定要重置所有数据吗?此操作不可恢复。')) resetAll()
          }}
        >
          重置所有数据
        </Button>
      </Card>

      <div className="text-center text-xs text-neutral-400 dark:text-neutral-500 py-4">
        Pomodoro v0.1.0 · 快捷键 Ctrl+Alt+P 开始/暂停
      </div>
    </div>
  )
}
