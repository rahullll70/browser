// const { contextBridge, ipcRenderer } = require('electron');

// contextBridge.exposeInMainWorld('browser', {
//   navigate: (url: string) => ipcRenderer.send('navigate', url),

//   minimize: () => ipcRenderer.send('window-minimize'),
//   maximize: () => ipcRenderer.send('window-maximize'),
//   close: () => ipcRenderer.send('window-close'),

//   onUrlChange: (cb: (url: string) => void) =>
//     ipcRenderer.on('url-changed', (_, url) => cb(url)),

//   onPageData: (cb: (data: any) => void) =>
//     ipcRenderer.on('page-data', (_, data) => cb(data)),
// });



// // preload/index.ts
// const { contextBridge, ipcRenderer } = require('electron');

// contextBridge.exposeInMainWorld('browser', {
//   navigate: (url) => ipcRenderer.send('navigate', url),
//   // ADD THESE: These link your UI icons to the main process
//   back: () => ipcRenderer.send('nav-back'),
//   forward: () => ipcRenderer.send('nav-forward'),
//   reload: () => ipcRenderer.send('nav-reload'),
  
//   onUrlChange: (callback) => {
//     const subscription = (_event, url) => callback(url);
//     ipcRenderer.on('url-changed', subscription);
//     return () => ipcRenderer.removeListener('url-changed', subscription);
//   },
//   onPageUpdate: (callback) => {
//     const subscription = (_event, data) => callback(data);
//     ipcRenderer.on('page-data', subscription);
//     return () => ipcRenderer.removeListener('page-data', subscription);
//   }
// });

// contextBridge.exposeInMainWorld('windowControls', {
//   minimize: () => ipcRenderer.send('window-minimize'),
//   maximize: () => ipcRenderer.send('window-maximize'),
//   close: () => ipcRenderer.send('window-close'),
// });


// const { contextBridge, ipcRenderer } = require('electron');

// contextBridge.exposeInMainWorld('browser', {
//   navigate: (url) => ipcRenderer.send('navigate', url),
//   back: () => ipcRenderer.send('nav-back'),
//   forward: () => ipcRenderer.send('nav-forward'),
//   reload: () => ipcRenderer.send('nav-reload'),
//   onUrlChange: (callback) => {
//     ipcRenderer.on('url-changed', (_event, url) => callback(url));
//   },
//   onPageUpdate: (callback) => {
//     ipcRenderer.on('page-data', (_event, data) => callback(data));
//   }
// });

// contextBridge.exposeInMainWorld('windowControls', {
//   minimize: () => ipcRenderer.send('window-minimize'),
//   maximize: () => ipcRenderer.send('window-maximize'),
//   close: () => ipcRenderer.send('window-close'),
// });

// import { contextBridge, ipcRenderer } from 'electron';

// contextBridge.exposeInMainWorld('browser', {
//   navigate: (data: any) => ipcRenderer.send('navigate', data),
//   back: () => ipcRenderer.send('nav-back'),
//   forward: () => ipcRenderer.send('nav-forward'),
//   reload: () => ipcRenderer.send('nav-reload'),

//   onUrlChange: (cb: (url: string) => void) =>
//     ipcRenderer.on('url-changed', (_, url) => cb(url)),

//   onPageData: (cb: (data: any) => void) =>
//     ipcRenderer.on('page-data', (_, data) => cb(data)),
// });

// contextBridge.exposeInMainWorld('windowControls', {
//   minimize: () => ipcRenderer.send('window-minimize'),
//   maximize: () => ipcRenderer.send('window-maximize'),
//   close: () => ipcRenderer.send('window-close'),
// });


import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('browser', {
  navigate: (url: string | { url: string; id?: number }) =>
    ipcRenderer.send('navigate', url),

  back: () => ipcRenderer.send('browser-back'),
  forward: () => ipcRenderer.send('browser-forward'),
  reload: () => ipcRenderer.send('browser-reload'),

  onUrlChange: (callback: (url: string) => void) => {
    const listener = (_: unknown, url: string) => callback(url);
    ipcRenderer.on('url-changed', listener);

    return () => ipcRenderer.removeListener('url-changed', listener);
  },

  onPageData: (callback: (data: { title: string; url: string }) => void) => {
    const listener = (_: unknown, data: { title: string; url: string }) =>
      callback(data);
    ipcRenderer.on('page-data', listener);

    return () => ipcRenderer.removeListener('page-data', listener);
  },
});

contextBridge.exposeInMainWorld('windowControls', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
});
