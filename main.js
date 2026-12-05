const { app, BrowserWindow, Menu, shell } = require('electron');

const SITE = 'https://basemmbgai-beep.github.io/AlGraoui-Family/';
const OFFLINE = 'data:text/html;charset=utf-8,' + encodeURIComponent(
  '<html dir="rtl"><body style="font-family:Segoe UI,Tahoma;background:#101614;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;text-align:center">' +
  '<div><h2>لا يوجد اتصال بالإنترنت</h2><p>تأكد من الاتصال ثم اضغط F5 لإعادة المحاولة</p></div></body></html>');

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1200, height: 850, minWidth: 420, minHeight: 600,
    title: 'AlGraoui Family', icon: require('path').join(__dirname, 'icon.png'), autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false }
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

app.whenReady().then(() => {
  createWindow();
  try {
    const { autoUpdater } = require('electron-updater');
    autoUpdater.checkForUpdatesAndNotify().catch(() => {});
  } catch (e) {}
});
app.on('window-all-closed', () => app.quit());
