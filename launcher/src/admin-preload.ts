import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('admin', {
  minimize:        ()             => ipcRenderer.send('win-min'),
  maximize:        ()             => ipcRenderer.send('win-max'),
  close:           ()             => ipcRenderer.send('win-close'),
  checkPrivateKey: ()             => ipcRenderer.invoke('check-private-key'),
  generateLicense: (dto: any)    => ipcRenderer.invoke('generate-license', dto),
  verifyLicense:   (key: string) => ipcRenderer.invoke('verify-license', key),
  loadLicenses:    ()             => ipcRenderer.invoke('load-licenses'),
  revokeLicense:   (hwid: string)=> ipcRenderer.invoke('revoke-license', hwid),
  copyText:        (t: string)   => ipcRenderer.invoke('copy-text', t),
  saveLicenseFile: (dto: any)    => ipcRenderer.invoke('save-license-file', dto),
});
