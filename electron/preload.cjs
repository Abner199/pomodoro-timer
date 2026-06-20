// 安全的 IPC 桥
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  store: {
    get: () => ipcRenderer.invoke('store:get'),
    set: (patch) => ipcRenderer.invoke('store:set', patch),
    reset: () => ipcRenderer.invoke('store:reset'),
  },
  timer: {
    start: () => ipcRenderer.invoke('timer:start'),
    pause: () => ipcRenderer.invoke('timer:pause'),
    resume: () => ipcRenderer.invoke('timer:resume'),
    reset: () => ipcRenderer.invoke('timer:reset'),
    skip: () => ipcRenderer.invoke('timer:skip'),
    setMode: (mode) => ipcRenderer.invoke('timer:setMode', mode),
    setActiveTask: (taskId) => ipcRenderer.invoke('timer:setActiveTask', taskId),
    setSessionCount: (n) => ipcRenderer.invoke('timer:setSessionCount', n),
  },
  notify: {
    test: () => ipcRenderer.invoke('notify:test'),
  },
  on: {
    tick: (cb) => {
      const handler = (_e, payload) => cb(payload)
      ipcRenderer.on('timer:tick', handler)
      return () => ipcRenderer.removeListener('timer:tick', handler)
    },
    phaseEnd: (cb) => {
      const handler = (_e, payload) => cb(payload)
      ipcRenderer.on('timer:phaseEnd', handler)
      return () => ipcRenderer.removeListener('timer:phaseEnd', handler)
    },
    stateSync: (cb) => {
      const handler = (_e, payload) => cb(payload)
      ipcRenderer.on('state:sync', handler)
      return () => ipcRenderer.removeListener('state:sync', handler)
    },
    menuResetData: (cb) => {
      const handler = () => cb()
      ipcRenderer.on('menu:reset-data', handler)
      return () => ipcRenderer.removeListener('menu:reset-data', handler)
    },
    menuToggleTimer: (cb) => {
      const handler = () => cb()
      ipcRenderer.on('menu:toggle-timer', handler)
      return () => ipcRenderer.removeListener('menu:toggle-timer', handler)
    },
    menuResetCurrent: (cb) => {
      const handler = () => cb()
      ipcRenderer.on('menu:reset-current', handler)
      return () => ipcRenderer.removeListener('menu:reset-current', handler)
    },
  },
  platform: process.platform,
})
