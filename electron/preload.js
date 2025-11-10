const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  startDiscovery: () => ipcRenderer.invoke('start-discovery'),
  getCameraByIP: (ip) => ipcRenderer.invoke('get-camera-by-ip', ip),
  startStream: (payload) => ipcRenderer.invoke('start-stream', payload),
  stopStream: (id) => ipcRenderer.invoke('stop-stream', id),
  listStreams: () => ipcRenderer.invoke('list-streams'),
  getStore: (key) => ipcRenderer.invoke('get-store', key),
  setStore: (key, value) => ipcRenderer.invoke('set-store', key, value)
});
