"use strict";
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('browser', {
  navigate: (data) => ipcRenderer.send('navigate', data),

  goBack: () => ipcRenderer.send('nav-back'),
  goForward: () => ipcRenderer.send('nav-forward'),
  reload: () => ipcRenderer.send('nav-reload'),

  onUrlChange: (cb) => {
    ipcRenderer.on('url-changed', (_, url) => cb(url));
    return () => ipcRenderer.removeAllListeners('url-changed');
  },

  onPageData: (cb) => {
    ipcRenderer.on('page-data', (_, data) => cb(data));
    return () => ipcRenderer.removeAllListeners('page-data');
  },

  openDevTools: () => ipcRenderer.send('open-devtools'),
});

contextBridge.exposeInMainWorld('windowControls', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
});

