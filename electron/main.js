const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
require('dotenv').config();
const discovery = require('./camera');
const streamer = require('./streamer');
const store = require('./store');

function createWindow() {
  const win = new BrowserWindow({
    width: 820,
    height: 820,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const isDev = !app.isPackaged;
  const devURL = 'http://localhost:3000';
  // Resolve production index.html robustly
  // Prefer path within the asar app; fall back to resources paths if needed.
  const candidatePaths = [
    path.join(__dirname, 'next', 'out', 'index.html'),
    path.join(process.resourcesPath || '', 'app', 'next', 'out', 'index.html'),
    path.join(process.resourcesPath || '', 'next', 'out', 'index.html')
  ].filter(Boolean);
  const prodIndexPath = candidatePaths.find(p => {
    try { return fs.existsSync(p); } catch { return false; }
  });

  if (isDev) {
    win.loadURL(devURL);
  } else {
    if (!prodIndexPath) {
      const msg = `Could not find Next export 'index.html'. Tried:\n${candidatePaths.join('\n')}`;
      console.error(msg);
      dialog.showErrorBox('Startup Error', msg);
    } else {
      console.log('Loading production index from:', prodIndexPath);
      win.loadFile(prodIndexPath).catch(err => {
        console.error('Failed to load index.html:', err);
        dialog.showErrorBox('Load Error', String(err));
      });
    }
    // Temporarily open DevTools in production to diagnose white screen
    win.webContents.openDevTools({ mode: 'detach' });
  }
}

app.whenReady().then(() => {
  createWindow();
  // discovery.startDiscovery();
  // streamer.init();
});

ipcMain.handle('get-camera-by-ip', async (_, ip) => discovery.getCameraByIP(ip));
ipcMain.handle('start-discovery', async () => discovery.startDiscovery());
ipcMain.handle('start-stream', async (_, payload) => streamer.startStreaming(payload));
ipcMain.handle('stop-stream', async (_, id) => streamer.stopStreaming(id));
ipcMain.handle('list-streams', async () => streamer.listStreams());
ipcMain.handle('get-store', async (_, key) => store.get(key));
ipcMain.handle('set-store', async (_, key, value) => store.set(key, value));

app.on('window-all-closed', () => {
  streamer.stopAll && streamer.stopAll();
  if (process.platform !== 'darwin') app.quit();
});
