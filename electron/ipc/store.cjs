// electron-store 包装层
const Store = require('electron-store')
const { DEFAULT_STATE } = require('../../shared/defaults.cjs')

let store = null
let cached = null

function getStore() {
  if (!store) {
    store = new Store({
      name: 'pomodoro',
      defaults: DEFAULT_STATE,
      clearInvalidConfig: true,
    })
    cached = migrateIfNeeded(store.store)
  }
  return { store, state: cached }
}

function migrateIfNeeded(state) {
  // 简单迁移:如果缺少字段则补齐
  const merged = JSON.parse(JSON.stringify(DEFAULT_STATE))
  if (state && typeof state === 'object') {
    if (state.settings) Object.assign(merged.settings, state.settings)
    if (Array.isArray(state.tasks)) merged.tasks = state.tasks
    if (state.stats && state.stats.byDay) {
      merged.stats.byDay = state.stats.byDay
      merged.stats.totalFocusSeconds = state.stats.totalFocusSeconds || 0
      merged.stats.totalSessions = state.stats.totalSessions || 0
    }
    if (state.currentTimer) {
      Object.assign(merged.currentTimer, state.currentTimer)
    }
  }
  return merged
}

function persistAll(state) {
  cached = state
  store.set(state)
}

// 供 timer.cjs 等内部模块直接覆盖缓存 + 持久化
function replaceState(next) {
  persistAll(next)
  return cached
}

// 供 timer.cjs 等内部模块做部分合并更新
function updateState(updater) {
  const next = typeof updater === 'function' ? updater(cached) : { ...cached, ...updater }
  persistAll(next)
  return cached
}

function register(ipcMain) {
  ipcMain.handle('store:get', () => {
    return cached
  })

  ipcMain.handle('store:set', (_e, patch) => {
    if (!patch || typeof patch !== 'object') return cached
    const next = { ...cached, ...patch }
    if (patch.settings) next.settings = { ...cached.settings, ...patch.settings }
    if (patch.stats) {
      next.stats = {
        byDay: { ...cached.stats.byDay, ...(patch.stats.byDay || {}) },
        totalFocusSeconds:
          patch.stats.totalFocusSeconds ?? cached.stats.totalFocusSeconds,
        totalSessions: patch.stats.totalSessions ?? cached.stats.totalSessions,
      }
    }
    if (patch.currentTimer) {
      next.currentTimer = { ...cached.currentTimer, ...patch.currentTimer }
    }
    if (Array.isArray(patch.tasks)) next.tasks = patch.tasks
    persistAll(next)
    return next
  })

  ipcMain.handle('store:reset', () => {
    cached = JSON.parse(JSON.stringify(DEFAULT_STATE))
    store.clear()
    store.set(cached)
    return cached
  })
}

module.exports = { register, getStore, replaceState, updateState }
