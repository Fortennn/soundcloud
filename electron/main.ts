import {
  app,
  BrowserWindow,
  ipcMain,
  shell,
  globalShortcut,
  nativeTheme,
  Menu,
  Tray,
  nativeImage,
  Notification,
} from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const isMac = process.platform === 'darwin';
const isWin = process.platform === 'win32';
const isDev = !!process.env.VITE_DEV_SERVER_URL;

process.env.APP_ROOT = path.join(__dirname, '..');
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;
const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist');

let mainWindow: BrowserWindow | null = null;
let miniWindow: BrowserWindow | null = null;
let tray: Tray | null = null;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1080,
    minHeight: 680,
    show: false,
    frame: false,
    titleBarStyle: isMac ? 'hiddenInset' : 'hidden',
    trafficLightPosition: { x: 16, y: 14 },
    backgroundColor: '#06070b',
    vibrancy: isMac ? 'under-window' : undefined,
    visualEffectState: isMac ? 'active' : undefined,
    backgroundMaterial: isWin ? 'mica' : undefined,
    transparent: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: true,
      spellcheck: false,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http')) shell.openExternal(url);
    return { action: 'deny' };
  });

  if (VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(RENDERER_DIST, 'index.html'));
  }

  const broadcast = (channel: string, payload?: unknown) => {
    BrowserWindow.getAllWindows().forEach((w) => {
      if (!w.isDestroyed()) w.webContents.send(channel, payload);
    });
  };

  mainWindow.on('maximize', () => broadcast('window:state', { maximized: true }));
  mainWindow.on('unmaximize', () => broadcast('window:state', { maximized: false }));
  mainWindow.on('enter-full-screen', () => broadcast('window:state', { fullscreen: true }));
  mainWindow.on('leave-full-screen', () => broadcast('window:state', { fullscreen: false }));
  mainWindow.on('focus', () => broadcast('window:state', { focused: true }));
  mainWindow.on('blur', () => broadcast('window:state', { focused: false }));

  return mainWindow;
}

function createMiniPlayer() {
  if (miniWindow && !miniWindow.isDestroyed()) {
    miniWindow.show();
    miniWindow.focus();
    return miniWindow;
  }

  miniWindow = new BrowserWindow({
    width: 380,
    height: 200,
    minWidth: 320,
    minHeight: 180,
    show: true,
    frame: false,
    resizable: true,
    alwaysOnTop: true,
    backgroundColor: '#06070b',
    transparent: false,
    parent: mainWindow ?? undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const url = VITE_DEV_SERVER_URL
    ? `${VITE_DEV_SERVER_URL}#/mini`
    : `file://${path.join(RENDERER_DIST, 'index.html')}#/mini`;
  miniWindow.loadURL(url);

  miniWindow.on('closed', () => {
    miniWindow = null;
  });

  return miniWindow;
}

function createTray() {
  if (tray) return tray;
  // 16x16 transparent placeholder; the renderer renders the real "now playing" surface.
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  tray.setToolTip('Soundwave');
  const menu = Menu.buildFromTemplate([
    {
      label: 'Show Soundwave',
      click: () => {
        if (!mainWindow) createMainWindow();
        mainWindow?.show();
        mainWindow?.focus();
      },
    },
    { type: 'separator' },
    {
      label: 'Play / Pause',
      accelerator: 'MediaPlayPause',
      click: () => mainWindow?.webContents.send('media:toggle'),
    },
    {
      label: 'Next Track',
      accelerator: 'MediaNextTrack',
      click: () => mainWindow?.webContents.send('media:next'),
    },
    {
      label: 'Previous Track',
      accelerator: 'MediaPreviousTrack',
      click: () => mainWindow?.webContents.send('media:previous'),
    },
    { type: 'separator' },
    {
      label: 'Mini Player',
      click: () => createMiniPlayer(),
    },
    { type: 'separator' },
    { label: 'Quit', role: 'quit' },
  ]);
  tray.setContextMenu(menu);
  return tray;
}

function registerMediaShortcuts() {
  const safeRegister = (accelerator: string, fn: () => void) => {
    try {
      globalShortcut.register(accelerator, fn);
    } catch {
      // ignore — some platforms / environments disallow media keys
    }
  };

  safeRegister('MediaPlayPause', () => mainWindow?.webContents.send('media:toggle'));
  safeRegister('MediaNextTrack', () => mainWindow?.webContents.send('media:next'));
  safeRegister('MediaPreviousTrack', () => mainWindow?.webContents.send('media:previous'));
  safeRegister('MediaStop', () => mainWindow?.webContents.send('media:stop'));
}

function registerIpc() {
  ipcMain.handle('app:meta', () => ({
    platform: process.platform,
    arch: process.arch,
    version: app.getVersion(),
    name: app.getName(),
    isDev,
  }));

  ipcMain.handle('window:minimize', () => mainWindow?.minimize());
  ipcMain.handle('window:maximize', () => {
    if (!mainWindow) return;
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  });
  ipcMain.handle('window:close', () => mainWindow?.close());
  ipcMain.handle('window:fullscreen', () => {
    if (!mainWindow) return;
    mainWindow.setFullScreen(!mainWindow.isFullScreen());
  });
  ipcMain.handle('window:open-mini-player', () => {
    createMiniPlayer();
  });

  ipcMain.handle('window:set-always-on-top', (_e, flag: boolean) => {
    mainWindow?.setAlwaysOnTop(flag);
  });

  ipcMain.handle('theme:get', () => ({
    shouldUseDarkColors: nativeTheme.shouldUseDarkColors,
    themeSource: nativeTheme.themeSource,
  }));

  ipcMain.handle('theme:set', (_e, source: 'system' | 'light' | 'dark') => {
    nativeTheme.themeSource = source;
  });

  ipcMain.handle('shell:open-external', (_e, url: string) => {
    if (!url || !/^https?:\/\//.test(url)) return false;
    shell.openExternal(url);
    return true;
  });

  ipcMain.handle('notify:show', (_e, payload: { title: string; body?: string; silent?: boolean }) => {
    if (!Notification.isSupported()) return false;
    new Notification({ title: payload.title, body: payload.body, silent: !!payload.silent }).show();
    return true;
  });

  ipcMain.handle('presence:update', (_e, payload: unknown) => {
    // Discord Rich Presence hook — wire to a discord-rpc client in a follow-up.
    if (process.env.SOUNDWAVE_LOG_PRESENCE) {
      console.log('[presence]', payload);
    }
    return true;
  });
}

app.setName('Soundwave');

app.whenReady().then(() => {
  createMainWindow();
  createTray();
  registerIpc();
  registerMediaShortcuts();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (!isMac) app.quit();
});
