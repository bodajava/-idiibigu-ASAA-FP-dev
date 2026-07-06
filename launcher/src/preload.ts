import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
  // Window controls
  minimize: () => ipcRenderer.send('win-minimize'),
  maximize: () => ipcRenderer.send('win-maximize'),
  close:    () => ipcRenderer.send('win-close'),

  // License
  getHwid:              ()            => ipcRenderer.invoke('get-hwid'),
  loadAndVerifyLicense: ()            => ipcRenderer.invoke('load-and-verify-license'),
  activateLicense:      (s: string)   => ipcRenderer.invoke('activate-license', s),
  deactivateLicense:    ()            => ipcRenderer.invoke('deactivate-license'),
  getLicenseInfo:       ()            => ipcRenderer.invoke('get-license-info'),

  // Components / environment
  checkComponents:     () => ipcRenderer.invoke('check-components'),
  dbEnsure:            () => ipcRenderer.invoke('db-ensure'),
  installChrome:       () => ipcRenderer.invoke('install-chrome'),
  openMariaDbDownload: () => ipcRenderer.invoke('open-mariadb-download'),

  // Server
  serverStart:  ()           => ipcRenderer.invoke('server-start'),
  serverStop:   ()           => ipcRenderer.invoke('server-stop'),
  serverStatus: ()           => ipcRenderer.invoke('server-status'),
  getAutoStart: ()           => ipcRenderer.invoke('get-autostart'),
  setAutoStart: (e: boolean) => ipcRenderer.invoke('set-autostart', e),
  openApp:      ()           => ipcRenderer.invoke('open-app'),
  getAppVersion:()           => ipcRenderer.invoke('get-app-version'),

  // IPC events (attach-once guard)
  getListenersAttached: ()   => ipcRenderer.invoke('get-listeners-attached'),
  setListenersAttached: ()   => ipcRenderer.invoke('set-listeners-attached'),
  onServerStatus: (cb: (d: any) => void) =>
    ipcRenderer.on('server-status', (_e, d) => cb(d)),
  onServerLog: (cb: (d: any) => void) =>
    ipcRenderer.on('server-log', (_e, d) => cb(d)),

  // Database
  dbBackup:     () => ipcRenderer.invoke('db-backup'),
  dbExport:     () => ipcRenderer.invoke('db-export'),
  dbRestore:    () => ipcRenderer.invoke('db-restore'),
  dbDelete:     () => ipcRenderer.invoke('db-delete'),
  dbRepair:     () => ipcRenderer.invoke('db-repair'),
  dbOptimize:   () => ipcRenderer.invoke('db-optimize'),
  listBackups:  () => ipcRenderer.invoke('list-backups'),
  openBackupDir:() => ipcRenderer.invoke('open-backup-dir'),
  saveLogs:      (t: string) => ipcRenderer.invoke('save-logs', t),
  deleteBackup:  (n: string) => ipcRenderer.invoke('delete-backup', n),
  restoreBackup: (n: string) => ipcRenderer.invoke('restore-backup', n),
  backupNowAuto: ()          => ipcRenderer.invoke('backup-now-auto'),

  // Config & paths
  getConfig:      ()        => ipcRenderer.invoke('get-config'),
  saveConfig:     (c: any)  => ipcRenderer.invoke('save-config', c),
  getBackendDir:  ()        => ipcRenderer.invoke('get-backend-dir'),
  pickBackendDir: ()        => ipcRenderer.invoke('pick-backend-dir'),

  // Updates & misc
  checkUpdate:    ()          => ipcRenderer.invoke('check-update'),
  downloadUpdate: ()          => ipcRenderer.invoke('download-update'),
  onUpdateProgress: (cb: (d: any) => void) =>
    ipcRenderer.on('update-progress', (_e, d) => cb(d)),
  openUrl:     (u: string)   => ipcRenderer.invoke('open-url', u),
  copyText:    (t: string)   => ipcRenderer.invoke('copy-text', t),
});
