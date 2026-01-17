const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const db = require('./db');
const scanner = require('./scanner');

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
    app.quit();
}

function createWindow() {
    const mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
        autoHideMenuBar: true,
        backgroundColor: '#000000', // Start with black background
        titleBarStyle: 'hidden', // Custom title bar if we want later
        titleBarOverlay: {
            color: '#000000',
            symbolColor: '#ffffff',
            height: 30
        }
    });

    const isDev = !app.isPackaged;

    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
}

app.whenReady().then(() => {
    db.init();

    // Register safe protocol for local media
    const { protocol } = require('electron');
    protocol.registerFileProtocol('media', (request, callback) => {
        const url = request.url.replace('media://', '');
        try {
            return callback(decodeURI(url));
        } catch (error) {
            console.error(error);
        }
    });

    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// IPC Setup
ipcMain.handle('ping', () => 'pong');

ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openDirectory'],
  });
  if (result.canceled) {
    return null;
  }
  const folderPath = result.filePaths[0];
  
  // Trigger scan in background (or await if you want blocking)
  // For better UX, we should probably start scanning and tell the frontend "Scanning started"
  // But for MVP, let's await it to notify completion.
  try {
      const count = await scanner.addFolderToLibrary(folderPath);
      return { path: folderPath, count }; // Return object
  } catch(e) {
      console.error(e);
      return { error: e.message };
  }
});

// IPC to get songs
ipcMain.handle('get-library', () => {
    return db.getAllSongs.all();
});
