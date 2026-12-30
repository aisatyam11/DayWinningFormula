import path from 'node:path';
import {
  app,
  BrowserWindow,
  globalShortcut,
  ipcMain,
  Menu,
  nativeImage,
  screen,
  session,
  Tray,
} from 'electron';
import { LocalStore } from './store';
import type { DatabaseState, NotchStatus } from './types';

const DEV_URL = process.env.VITE_DEV_SERVER_URL || '';

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      positionMainWindow();
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

let mainWindow: BrowserWindow | null = null;
let notchWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let store: LocalStore;
let isQuitting = false;
let isExpanded = false;
let lastToggleAt = 0;
let lastBlurHideAt = 0;

const NOTCH_SIZE = { width: 60, height: 60 };
const COMPACT_SIZE = { width: 460, height: 540 };
const EXPANDED_SIZE = { width: 880, height: 640 };

function createTrayIcon(): Electron.NativeImage {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <rect x="2" y="2" width="28" height="28" rx="9" fill="#18181b"/>
    <circle cx="16" cy="16" r="6" fill="#f59e0b"/>
  </svg>`;
  return nativeImage
    .createFromDataURL(`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`)
    .resize({ width: 16, height: 16 });
}

function getAppUrl(hash = ''): string {
  if (DEV_URL) {
    return `${DEV_URL}${hash}`;
  }
  const indexPath = path.join(__dirname, '..', 'dist', 'index.html');
  return `file://${indexPath}${hash}`;
}

function getDefaultNotchPos(): { x: number; y: number } {
  const workArea = screen.getPrimaryDisplay().workArea;
  const x = Math.round(workArea.x + (workArea.width - NOTCH_SIZE.width) / 2);
  const y = Math.round(workArea.y + workArea.height - NOTCH_SIZE.height - 14);
  return { x, y };
}

function positionMainWindow(): void {
  if (!mainWindow) return;
  const workArea = screen.getPrimaryDisplay().workArea;
  const target = isExpanded ? EXPANDED_SIZE : COMPACT_SIZE;
  mainWindow.setSize(target.width, target.height, false);

  const notchBounds = notchWindow && !notchWindow.isDestroyed()
    ? notchWindow.getBounds()
    : { ...getDefaultNotchPos(), ...NOTCH_SIZE };

  const notchCenterX = notchBounds.x + notchBounds.width / 2;
  const notchCenterY = notchBounds.y + notchBounds.height / 2;
  const workCenterY = workArea.y + workArea.height / 2;

  let x = Math.round(notchCenterX - target.width / 2);
  x = Math.max(workArea.x + 12, Math.min(x, workArea.x + workArea.width - target.width - 12));

  let y: number;
  if (notchCenterY > workCenterY) {
    // Pill is in the bottom half -> open card cleanly ABOVE the pill
    y = notchBounds.y - target.height - 10;
  } else {
    // Pill is in the top half -> open card cleanly BELOW the pill
    y = notchBounds.y + notchBounds.height + 10;
  }
  y = Math.max(workArea.y + 10, Math.min(y, workArea.y + workArea.height - target.height - 10));

  mainWindow.setPosition(x, y, false);
}

function createNotchWindow(): void {
  const savedPos = store.getState().settings.notchPosition;
  const workArea = screen.getPrimaryDisplay().workArea;
  const fallback = getDefaultNotchPos();

  const x = savedPos
    ? Math.max(workArea.x, Math.min(savedPos.x, workArea.x + workArea.width - NOTCH_SIZE.width))
    : fallback.x;
  const y = savedPos
    ? Math.max(workArea.y, Math.min(savedPos.y, workArea.y + workArea.height - NOTCH_SIZE.height))
    : fallback.y;

  notchWindow = new BrowserWindow({
    width: NOTCH_SIZE.width,
    height: NOTCH_SIZE.height,
    x,
    y,
    frame: false,
    transparent: true,
    resizable: false,
    movable: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    focusable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  notchWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  notchWindow.setAlwaysOnTop(true, 'screen-saver');
  void notchWindow.loadURL(getAppUrl('#/notch'));

  let moveTimer: NodeJS.Timeout | null = null;
  notchWindow.on('moved', () => {
    if (!notchWindow || notchWindow.isDestroyed()) return;
    if (moveTimer) clearTimeout(moveTimer);
    moveTimer = setTimeout(() => {
      if (!notchWindow || notchWindow.isDestroyed()) return;
      const [nx, ny] = notchWindow.getPosition();
      const current = store.getState();
      store.setState({
        ...current,
        settings: { ...current.settings, notchPosition: { x: nx, y: ny } },
      });
    }, 200);
  });

  notchWindow.on('closed', () => {
    notchWindow = null;
  });
}

function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: COMPACT_SIZE.width,
    height: COMPACT_SIZE.height,
    minWidth: 380,
    minHeight: 440,
    frame: false,
    transparent: true,
    show: false,
    resizable: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  positionMainWindow();
  void mainWindow.loadURL(getAppUrl());

  mainWindow.on('blur', () => {
    if (mainWindow && mainWindow.isVisible() && !isExpanded) {
      lastBlurHideAt = Date.now();
      mainWindow.hide();
    }
  });

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function toggleMainWindow(): void {
  const now = Date.now();
  if (now - lastToggleAt < 250) return;
  lastToggleAt = now;

  if (!mainWindow) {
    createMainWindow();
  }
  if (!mainWindow) return;

  // If the window was just hidden by blur (e.g. user clicked the tray icon or floating pill
  // while the popup was open), treat this click as "close" rather than immediately reopening.
  if (!mainWindow.isVisible() && now - lastBlurHideAt < 450) {
    lastBlurHideAt = 0;
    return;
  }

  if (mainWindow.isVisible()) {
    mainWindow.hide();
  } else {
    positionMainWindow();
    mainWindow.show();
    mainWindow.focus();
  }
}

function createTray(): void {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('DayWinningFormula — Click or press Ctrl+Shift+Space');

  const rebuildMenu = () => {
    const settings = store.getState().settings;
    const contextMenu = Menu.buildFromTemplate([
      { label: 'Open DayWinningFormula', click: () => toggleMainWindow() },
      {
        label: 'Show Floating Wave Pill',
        type: 'checkbox',
        checked: settings.showNotch,
        click: (item) => {
          const current = store.getState();
          store.setState({
            ...current,
            settings: { ...current.settings, showNotch: item.checked },
          });
          if (item.checked) {
            if (!notchWindow) createNotchWindow();
            notchWindow?.showInactive();
          } else {
            notchWindow?.hide();
          }
        },
      },
      {
        label: 'Reset Pill Position',
        click: () => {
          const pos = getDefaultNotchPos();
          const current = store.getState();
          store.setState({
            ...current,
            settings: { ...current.settings, notchPosition: pos },
          });
          notchWindow?.setPosition(pos.x, pos.y, false);
        },
      },
      {
        label: 'Launch on Startup',
        type: 'checkbox',
        checked: settings.openAtLogin,
        click: (item) => {
          const current = store.getState();
          store.setState({
            ...current,
            settings: { ...current.settings, openAtLogin: item.checked },
          });
          app.setLoginItemSettings({ openAtLogin: item.checked });
        },
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          isQuitting = true;
          app.quit();
        },
      },
    ]);
    tray?.setContextMenu(contextMenu);
  };

  rebuildMenu();
  tray.on('click', () => toggleMainWindow());
}

function registerIpc(): void {
  ipcMain.handle('db:get', () => store.getState());

  ipcMain.handle('db:save', (_event, nextState: DatabaseState) => {
    const saved = store.setState(nextState);
    app.setLoginItemSettings({ openAtLogin: saved.settings.openAtLogin });
    if (saved.settings.showNotch) {
      if (!notchWindow) createNotchWindow();
      notchWindow?.showInactive();
    } else {
      notchWindow?.hide();
    }
    return saved;
  });

  ipcMain.handle('window:toggle-main', () => toggleMainWindow());
  ipcMain.handle('window:hide-main', () => mainWindow?.hide());
  ipcMain.on('notch:move-by', (_event, dx: number, dy: number) => {
    if (!notchWindow || notchWindow.isDestroyed()) return;
    const [cx, cy] = notchWindow.getPosition();
    const workArea = screen.getPrimaryDisplay().workArea;
    const nx = Math.max(workArea.x, Math.min(cx + Math.round(dx), workArea.x + workArea.width - NOTCH_SIZE.width));
    const ny = Math.max(workArea.y, Math.min(cy + Math.round(dy), workArea.y + workArea.height - NOTCH_SIZE.height));
    notchWindow.setPosition(nx, ny, false);
    const current = store.getState();
    store.setState({
      ...current,
      settings: { ...current.settings, notchPosition: { x: nx, y: ny } },
    });
  });
  ipcMain.handle('window:set-expanded', (_event, expanded: boolean) => {
    isExpanded = expanded;
    positionMainWindow();
  });
  ipcMain.handle('window:set-notch', (_event, visible: boolean) => {
    if (visible) {
      if (!notchWindow) createNotchWindow();
      notchWindow?.showInactive();
    } else {
      notchWindow?.hide();
    }
  });

  ipcMain.on('notch:update-status', (_event, status: NotchStatus) => {
    if (notchWindow && !notchWindow.isDestroyed()) {
      notchWindow.webContents.send('notch:status', status);
    }
  });
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(permission === 'media');
  });

  store = new LocalStore();
  if (app.isPackaged) {
    app.setLoginItemSettings({ openAtLogin: store.getState().settings.openAtLogin });
  }
  registerIpc();
  createTray();
  createMainWindow();
  createNotchWindow();

  globalShortcut.register('CommandOrControl+Shift+Space', () => {
    toggleMainWindow();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && isQuitting) {
    app.quit();
  }
});
