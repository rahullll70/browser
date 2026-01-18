// navigation.ts
import { IpcMain, BrowserView } from 'electron';

export function registerNavigation(
  ipcMain: IpcMain,
  browserViews: Map<number, BrowserView>,
  getActiveTabId: () => number | null 
) {
  ipcMain.on('nav-back', () => {
    const id = getActiveTabId();
    const view = id ? browserViews.get(id) : null;
    if (view && view.webContents.canGoBack()) view.webContents.goBack();
  });

  ipcMain.on('nav-forward', () => {
    const id = getActiveTabId();
    const view = id ? browserViews.get(id) : null;
    if (view && view.webContents.canGoForward()) view.webContents.goForward();
  });

  ipcMain.on('nav-reload', () => {
    const id = getActiveTabId();
    const view = id ? browserViews.get(id) : null;
    view?.webContents.reload();
  });

  ipcMain.on('navigate', (_event, input: string) => {
    const id = getActiveTabId();
    const view = id ? browserViews.get(id) : null;
    if (!view || !input) return;

    let url = input.trim();
    const isUrl = url.includes('.');

    if (isUrl) {
      url = url.startsWith('http') ? url : `https://${url}`;
    } else {
      url = `https://search.brave.com/search?q=${encodeURIComponent(url)}`;
    }

    view.webContents.loadURL(url);
    
    // --- CRITICAL FIX FOR CLICKING ---
    // This tells Electron to let the website handle mouse clicks
    view.webContents.focus(); 
  });
}