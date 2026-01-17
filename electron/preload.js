const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    ping: () => ipcRenderer.invoke('ping'),
    selectFolder: () => ipcRenderer.invoke('select-folder'),
    getLibrary: () => ipcRenderer.invoke('get-library'),
});
