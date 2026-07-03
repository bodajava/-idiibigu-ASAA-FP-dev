import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
  minimize:  () => ipcRenderer.send('win-minimize'),
  maximize:  () => ipcRenderer.send('win-maximize'),
  close:     () => ipcRenderer.send('win-close'),

  getHwid:               ()  => ipcRenderer.invoke('get-hwid'),
  loadAndVerifyLicense:  ()  => ipcRenderer.invoke('load-and-verify-license'),
  activateLicense: (s: string) => ipcRenderer.invoke('activate-license', s),
  deactivateLicense:     ()  => ipcRenderer.invoke('deactivate-license'),
  getLicenseInfo:        ()  => ipcRenderer.invoke('get-license-info'),

  serverStart:  ()           => ipcRenderer.invoke('server-start'),
  serverStop:   ()           => ipcRenderer.invoke('server-stop'),
  serverStatus: ()           => ipcRenderer.invoke('server-status'),
  getAutoStart: ()           => ipcRenderer.invoke('get-autostart'),
  setAutoStart: (e: boolean) => ipcRenderer.invoke('set-autostart', e),
  openApp:      ()           => ipcRenderer.invoke('open-app'),
  onServerStatus: (cb: (d: any) => void) =>
    ipcRenderer.on('server-status', (_e, d) => cb(d)),
  onServerLog: (cb: (d: any) => void) =>
    ipcRenderer.on('server-log', (_e, d) => cb(d)),

  dbBackup:    () => ipcRenderer.invoke('db-backup'),
  dbExport:    () => ipcRenderer.invoke('db-export'),
  dbRestore:   () => ipcRenderer.invoke('db-restore'),
  dbDelete:    () => ipcRenderer.invoke('db-delete'),
  listBackups: () => ipcRenderer.invoke('list-backups'),

  checkUpdate: ()           => ipcRenderer.invoke('check-update'),
  openUrl:     (u: string)  => ipcRenderer.invoke('open-url', u),
  copyText:    (t: string)  => ipcRenderer.invoke('copy-text', t),
});
