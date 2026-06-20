// 渲染端 IPC 封装
import { fallback } from './fallbackTimer'

const api = typeof window !== 'undefined' ? window.api : null

export const isElectron = !!api

// 浏览器模式下的"伪 IPC":在渲染端用 fallback 引擎执行
let fallbackCtx = null
export function bindFallback(ctx) {
  fallbackCtx = ctx
}

export const ipc = {
  store: {
    get: () => api?.store.get() ?? Promise.resolve(null),
    set: (patch) => api?.store.set(patch) ?? Promise.resolve(null),
    reset: () => api?.store.reset() ?? Promise.resolve(null),
  },
  timer: {
    start: () =>
      api?.timer.start() ?? (fallbackCtx && fallback.start(fallbackCtx.get, fallbackCtx.set)),
    pause: () =>
      api?.timer.pause() ?? (fallbackCtx && fallback.pause(fallbackCtx.get, fallbackCtx.set)),
    resume: () =>
      api?.timer.resume() ?? (fallbackCtx && fallback.resume(fallbackCtx.get, fallbackCtx.set)),
    reset: () =>
      api?.timer.reset() ?? (fallbackCtx && fallback.reset(fallbackCtx.get, fallbackCtx.set)),
    skip: () =>
      api?.timer.skip() ?? (fallbackCtx && fallback.skip(fallbackCtx.get, fallbackCtx.set)),
    setMode: (mode) =>
      api?.timer.setMode(mode) ??
      (fallbackCtx && fallback.setMode(fallbackCtx.get, fallbackCtx.set, mode)),
    setActiveTask: (id) =>
      api?.timer.setActiveTask(id) ??
      (fallbackCtx && fallback.setActiveTask(fallbackCtx.get, fallbackCtx.set, id)),
    setSessionCount: (n) => api?.timer.setSessionCount(n),
  },
  notify: {
    test: () => api?.notify.test() ?? (() => alert('浏览器模式下不支持系统通知'))(),
  },
  on: {
    tick: (cb) => (api?.on ? api.on.tick(cb) : fallback.on('tick', cb)),
    phaseEnd: (cb) => (api?.on ? api.on.phaseEnd(cb) : fallback.on('phaseEnd', cb)),
    stateSync: (cb) => (api?.on ? api.on.stateSync(cb) : fallback.on('stateSync', cb)),
    menuResetData: (cb) => api?.on?.menuResetData?.(cb) ?? (() => {}),
    menuToggleTimer: (cb) => api?.on?.menuToggleTimer?.(cb) ?? (() => {}),
    menuResetCurrent: (cb) => api?.on?.menuResetCurrent?.(cb) ?? (() => {}),
  },
  platform: api?.platform ?? 'web',
}
