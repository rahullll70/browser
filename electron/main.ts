import { app, BrowserWindow, ipcMain, BrowserView, session } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { ElectronBlocker } from '@cliqz/adblocker-electron';
import fetch from 'cross-fetch';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const tabUrls = new Map<number, string>();
const tabMode = new Map<number, 'home' | 'web'>();

let mainWindow: BrowserWindow | null = null;
const browserViews = new Map<number, BrowserView>();
let activeTabId: number | null = null;

const NAVBAR_HEIGHT = 87;
const DASHBOARD_URL = 'http://localhost:3000';

/* ---------------- HELPERS ---------------- */

function normalizeUrl(input: string | null) {
  if (!input) return null;

  const q = input.trim();

  if (!q || q === 'https:' || q === 'http:') return null;

  if (/^https?:\/\//i.test(q)) return q;

  if (q.includes('.') && !q.includes(' ')) return `https://${q}`;

  return `https://search.brave.com/search?q=${encodeURIComponent(q)}&source=desktop`;
}

function updateViewBounds(view: BrowserView) {
  if (!mainWindow) return;

  const bounds = mainWindow.getContentBounds();
  view.setBounds({
    x: 0,
    y: NAVBAR_HEIGHT,
    width: bounds.width,
    height: bounds.height - NAVBAR_HEIGHT,
  });

  view.setAutoResize({ width: true, height: true });
}

function detachAllViews() {
  if (!mainWindow) return;
  for (const view of browserViews.values()) {
    try {
      mainWindow.removeBrowserView(view);
    } catch {}
  }
}

/* ---------------- VIEW SETUP ---------------- */

function setupView(view: BrowserView) {
  view.webContents.on('did-navigate', (_, url) => {
    mainWindow?.webContents.send('url-changed', url);
  });

  view.webContents.on('did-navigate-in-page', (_, url) => {
    mainWindow?.webContents.send('url-changed', url);
  });

  view.webContents.on('page-title-updated', (_, title) => {
    mainWindow?.webContents.send('page-data', {
      title: title.replace(/brave/gi, 'Horizon'),
      url: view.webContents.getURL(),
    });
  });

  view.webContents.setWindowOpenHandler(({ url }) => {
    mainWindow?.webContents.send('navigate', {
      url,
      id: activeTabId,
    });
    return { action: 'deny' };
  });
}

/* -------- NAV CONTROLS (REGISTER ONCE) -------- */

ipcMain.on('nav-back', () => {
  if (!activeTabId) return;
  const view = browserViews.get(activeTabId);
  if (view?.webContents.canGoBack()) {
    view.webContents.goBack();
  }
});

ipcMain.on('nav-forward', () => {
  if (!activeTabId) return;
  const view = browserViews.get(activeTabId);
  if (view?.webContents.canGoForward()) {
    view.webContents.goForward();
  }
});

ipcMain.on('nav-reload', () => {
  if (!activeTabId) return;
  const view = browserViews.get(activeTabId);
  if (view) {
    view.webContents.reload();
  }
});

/* ---------------- WINDOW ---------------- */

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1300,
    height: 900,
    frame: false,
    backgroundColor: '#18181b',
    icon: path.join(__dirname, '..', 'public', 'horizon-logo.png'),
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const blocker = await ElectronBlocker.fromPrebuiltAdsAndTracking(fetch);
  blocker.enableBlockingInSession(session.defaultSession);

  /* -------- WINDOW CONTROLS -------- */

  ipcMain.on('window-minimize', () => mainWindow?.minimize());
  ipcMain.on('window-maximize', () =>
    mainWindow?.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize(),
  );
  ipcMain.on('window-close', () => app.quit());

  /* -------- NAVIGATION -------- */

  ipcMain.on('navigate', (_, data) => {
    if (!mainWindow) return;

    const tabId = typeof data === 'object' ? data.id : (activeTabId ?? 1);
    const rawUrl = typeof data === 'object' ? data.url : data;

    activeTabId = tabId;

    let view = browserViews.get(tabId);

    if (!view) {
      view = new BrowserView({
        webPreferences: {
          contextIsolation: true,
          nodeIntegration: false,
        },
      });
      setupView(view);
      browserViews.set(tabId, view);
    }

    // 🔥 detach ALL views before switching
    detachAllViews();

    /* -------- HOME -------- */
    if (rawUrl === 'home' || rawUrl === DASHBOARD_URL) {
      tabMode.set(tabId, 'home');
      tabUrls.delete(tabId);

      mainWindow.webContents.send('page-data', {
        title: 'New Tab',
        url: '',
      });
      mainWindow.webContents.send('url-changed', '');
      mainWindow.webContents.focus();
      return;
    }

    /* -------- WEB -------- */
    const finalUrl = normalizeUrl(rawUrl);
    if (!finalUrl) return;

    tabMode.set(tabId, 'web');

    mainWindow.setBrowserView(view);
    updateViewBounds(view);

    if (tabUrls.get(tabId) !== finalUrl) {
      tabUrls.set(tabId, finalUrl);
      view.webContents.loadURL(finalUrl).catch(console.error);
    }

    view.webContents.focus();
  });

  /* -------- LOAD DASHBOARD -------- */

  mainWindow.loadURL(DASHBOARD_URL);

  mainWindow.on('resize', () => {
    if (!activeTabId) return;
    const view = browserViews.get(activeTabId);
    if (view) updateViewBounds(view);
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
