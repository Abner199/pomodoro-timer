import { useState } from 'react'
import SideNav from './SideNav'
import TimerView from '../timer/TimerView'
import TaskView from '../tasks/TaskView'
import StatsView from '../stats/StatsView'
import SettingsView from '../settings/SettingsView'

export default function AppShell() {
  const [view, setView] = useState('timer')

  return (
    <div className="h-full flex bg-neutral-50 dark:bg-neutral-900">
      <aside className="w-56 flex-shrink-0 border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50">
        <div className="px-5 py-5">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🍅</span>
            <span className="font-bold text-lg tracking-tight">Pomodoro</span>
          </div>
        </div>
        <SideNav active={view} onChange={setView} />
      </aside>
      <main className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="max-w-3xl mx-auto px-6 py-6">
          {view === 'timer' && <TimerView />}
          {view === 'tasks' && <TaskView />}
          {view === 'stats' && <StatsView />}
          {view === 'settings' && <SettingsView />}
        </div>
      </main>
    </div>
  )
}
