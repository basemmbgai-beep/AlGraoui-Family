const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('graouiDesktop', {
  version: ipcRenderer.sendSync('gd-version'),
  onUpdate: (cb) => { ipcRenderer.on('gd-update', (_e, d) => cb(d)); ipcRenderer.send('gd-ready'); },
  download: () => ipcRenderer.send('gd-download'),
  install: () => ipcRenderer.send('gd-install')
});
