const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');

const SITE = 'https://basemmbgai-beep.github.io/AlGraoui-Family/';
const OFFLINE = 'data:text/html;charset=utf-8,' + encodeURIComponent(
  '<html dir="rtl"><body style="font-family:Segoe UI,Tahoma;background:#101614;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;text-align:center">' +
  '<div><h2>لا يوجد اتصال بالإنترنت</h2><p>تأكد من الاتصال ثم اضغط F5 لإعادة المحاولة</p></div></body></html>');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1200, height: 850, minWidth: 420, minHeight: 600,
    title: 'AlGraoui Family', icon: require('path').join(__dirname, 'icon.png'), autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, preload: require('path').join(__dirname, 'preload.js') }
  });
  Menu.setApplicationMenu(null);
  win.loadURL(SITE);
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => {
    if (isMain && code !== -3) win.loadURL(OFFLINE);
  });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F5') win.loadURL(SITE);
  });
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
}

let lastUpdate = null;
function pushUpdate(d) { lastUpdate = d; if (win && !win.isDestroyed()) win.webContents.send('gd-update', d); }

if (process.platform === 'win32') app.setAppUserModelId('com.algraoui.familytasks');
app.whenReady().then(() => {
  ipcMain.on('gd-version', (e) => { e.returnValue = app.getVersion(); });
  ipcMain.on('gd-ready', () => { if (lastUpdate && win) win.webContents.send('gd-update', lastUpdate); });
  createWindow();
  try {
    const { autoUpdater } = require('electron-updater');
    autoUpdater.autoDownload = false;
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.on('update-available', (i) => pushUpdate({ state: 'available', version: i.version }));
    autoUpdater.on('download-progress', (p) => pushUpdate({ state: 'progress', percent: Math.round(p.percent) }));
    autoUpdater.on('update-downloaded', (i) => pushUpdate({ state: 'ready', version: i.version }));
    autoUpdater.on('error', () => { if (lastUpdate && lastUpdate.state === 'progress') pushUpdate({ state: 'error' }); });
    ipcMain.on('gd-download', () => autoUpdater.downloadUpdate().catch(() => pushUpdate({ state: 'error' })));
    ipcMain.on('gd-install', () => autoUpdater.quitAndInstall());
    const check = () => autoUpdater.checkForUpdates().catch(() => {});
    check();
    setInterval(check, 60 * 60 * 1000);
  } catch (e) {}
});
app.on('window-all-closed', () => app.quit());
