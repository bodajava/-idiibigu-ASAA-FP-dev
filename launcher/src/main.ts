import { app, BrowserWindow, ipcMain, dialog, shell, Tray, Menu, nativeImage, clipboard } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import * as child_process from 'child_process';
import { machineIdSync } from 'node-machine-id';
import {
  verifyLicense,
  saveLicenseString,
  loadLicenseString,
  deleteLicenseFile,
} from './license-verifier';

// ─── Constants ────────────────────────────────────────────────────────────────
const APP_VERSION   = '1.1.0';
const GITHUB_REPO   = 'idiibigu/ASAA-FP-A';
const SERVER_PORT   = 3001;
const BACKUP_DIR    = path.join(app.getPath('documents'), 'idiibi-backups');
const CONFIG_FILE   = path.join(app.getPath('userData'), 'config.json');

// ─── Config ───────────────────────────────────────────────────────────────────
interface AppConfig {
  backendDir?: string;
  autoStartServer?: boolean;
  language?: 'en' | 'ar';
}

function loadConfig(): AppConfig {
  try {
    if (fs.existsSync(CONFIG_FILE)) return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  } catch {}
  return {};
}

function saveConfig(cfg: AppConfig): void {
  const current = loadConfig();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify({ ...current, ...cfg }, null, 2));
}

// ─── Backend path resolution ──────────────────────────────────────────────────
function resolveBackendDir(): string {
  // 1. Saved config
  const cfg = loadConfig();
  if (cfg.backendDir && fs.existsSync(path.join(cfg.backendDir, 'package.json'))) {
    return cfg.backendDir;
  }

  // 2. When packaged: look relative to exe location
  if (app.isPackaged) {
    const exeDir = path.dirname(app.getPath('exe'));
    const candidates = [
      path.join(exeDir, '..', '..', '..', 'backend'),  // release/launcher/ → up 3
      path.join(exeDir, '..', '..', 'backend'),
      path.join(exeDir, '..', 'backend'),
      path.join(exeDir, 'backend'),
    ];
    for (const c of candidates) {
      if (fs.existsSync(path.join(c, 'package.json'))) return c;
    }
  }

  // 3. Dev fallback: launcher/dist/main.js → ../../backend
  return path.join(__dirname, '..', '..', 'backend');
}

// ─── Node executable ──────────────────────────────────────────────────────────
function findNodeExe(): string {
  // In dev, process.execPath IS node.exe
  if (!app.isPackaged) return process.execPath;

  // In packaged app, process.execPath is the Electron exe — use system node
  try {
    const result = child_process.execSync('where node', { shell: 'cmd.exe' })
      .toString().split('\n')[0].trim();
    if (result && fs.existsSync(result)) return result;
  } catch {}
  return 'node';
}

// ─── State ────────────────────────────────────────────────────────────────────
let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let serverProcess: child_process.ChildProcess | null = null;
let serverStartTime: number | null = null;
let listenersAttached = false;

// ─── Window ───────────────────────────────────────────────────────────────────
function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 820,
    minHeight: 600,
    resizable: true,
    frame: false,
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'idiibi FPA Launcher',
    show: false,
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
  mainWindow.once('ready-to-show', () => mainWindow!.show());
  mainWindow.on('close', (e) => { e.preventDefault(); mainWindow!.hide(); });
}

// ─── Tray ─────────────────────────────────────────────────────────────────────
function createTray(): void {
  const trayImg = nativeImage.createEmpty();
  tray = new Tray(trayImg);
  tray.setToolTip('idiibi FPA Launcher');
  updateTrayMenu();
  tray.on('double-click', () => mainWindow?.show());
}

function updateTrayMenu(): void {
  if (!tray) return;
  const running = serverProcess !== null && !serverProcess.killed;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'idiibi FPA Launcher', enabled: false },
    { label: `v${APP_VERSION}`, enabled: false },
    { type: 'separator' },
    { label: running ? '🟢 Server Running' : '🔴 Server Stopped', enabled: false },
    {
      label: running ? 'Stop Server' : 'Start Server',
      click: () => running ? stopServer() : startServer(),
    },
    { type: 'separator' },
    { label: 'Open Launcher', click: () => mainWindow?.show() },
    {
      label: 'Open App in Browser',
      click: () => shell.openExternal(`http://localhost:${SERVER_PORT}`),
    },
    { type: 'separator' },
    { label: 'Quit', click: () => { stopServer(); app.exit(0); } },
  ]));
}

// ─── Server ───────────────────────────────────────────────────────────────────
function sendLog(msg: string, level: 'info' | 'ok' | 'err' = 'info'): void {
  mainWindow?.webContents.send('server-log', { msg, level });
}

function sendStatus(running: boolean): void {
  mainWindow?.webContents.send('server-status', {
    running,
    port: SERVER_PORT,
    uptime: running && serverStartTime ? Math.floor((Date.now() - serverStartTime) / 1000) : 0,
  });
}

function startServer(): void {
  if (serverProcess && !serverProcess.killed) {
    sendStatus(true);
    return;
  }

  const backendDir = resolveBackendDir();
  const entryPoint = path.join(backendDir, 'dist', 'src', 'main.js');

  if (!fs.existsSync(entryPoint)) {
    sendLog(`Backend not found at: ${backendDir}`, 'err');
    sendLog('Please check backend path in Settings.', 'err');
    sendStatus(false);
    return;
  }

  sendLog('Starting server…');

  // Read .env
  const envPath = path.join(backendDir, '.env');
  const extraEnv: Record<string, string> = {};
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m) extraEnv[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }

  const nodeExe = findNodeExe();
  sendLog(`Node: ${nodeExe}`, 'info');
  sendLog(`Backend: ${backendDir}`, 'info');

  serverProcess = child_process.spawn(nodeExe, [entryPoint], {
    cwd: backendDir,
    env: {
      ...process.env,
      ...extraEnv,
      NODE_ENV: 'production',
      PORT: String(SERVER_PORT),
    },
    detached: false,
  });

  serverProcess.stdout?.on('data', (data: Buffer) => {
    const line = data.toString().trim();
    if (!line) return;
    sendLog(line, 'ok');
    if (line.includes('successfully started') || line.includes('listening')) {
      serverStartTime = Date.now();
      sendStatus(true);
      updateTrayMenu();

      // Auto-open browser if configured
      const cfg = loadConfig();
      if (cfg.autoStartServer) {
        shell.openExternal(`http://localhost:${SERVER_PORT}`);
      }
    }
  });

  serverProcess.stderr?.on('data', (data: Buffer) => {
    const line = data.toString().trim();
    if (line) sendLog(line, 'err');
  });

  serverProcess.on('error', (err) => {
    sendLog(`Failed to start: ${err.message}`, 'err');
    serverProcess = null;
    serverStartTime = null;
    sendStatus(false);
    updateTrayMenu();
  });

  serverProcess.on('exit', (code) => {
    sendLog(`Server stopped (exit ${code ?? '?'})`, code === 0 ? 'info' : 'err');
    serverProcess = null;
    serverStartTime = null;
    sendStatus(false);
    updateTrayMenu();
  });

  // Optimistic UI after 3s
  setTimeout(() => {
    if (serverProcess && !serverProcess.killed && !serverStartTime) {
      serverStartTime = Date.now();
      sendStatus(true);
      updateTrayMenu();
    }
  }, 3000);
}

function stopServer(): void {
  if (!serverProcess || serverProcess.killed) return;
  sendLog('Stopping server…');
  serverProcess.kill('SIGTERM');
  setTimeout(() => { try { serverProcess?.kill('SIGKILL'); } catch {} }, 3000);
  serverProcess = null;
  serverStartTime = null;
  updateTrayMenu();
  sendStatus(false);
}

// ─── Auto-start ───────────────────────────────────────────────────────────────
function setAutoStart(enable: boolean): void {
  const key = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run';
  if (enable) {
    const appExe = `"${app.getPath('exe')}"`;
    child_process.execSync(`reg add "${key}" /v "idiibi FPA Launcher" /t REG_SZ /d ${appExe} /f`, { shell: 'cmd.exe' });
  } else {
    try { child_process.execSync(`reg delete "${key}" /v "idiibi FPA Launcher" /f`, { shell: 'cmd.exe' }); } catch {}
  }
}

function getAutoStart(): boolean {
  try {
    child_process.execSync('reg query "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" /v "idiibi FPA Launcher"', { shell: 'cmd.exe' });
    return true;
  } catch { return false; }
}

// ─── Database ─────────────────────────────────────────────────────────────────
function getDbParams() {
  const backendDir = resolveBackendDir();
  const envPath = path.join(backendDir, '.env');
  let dbUrl = 'mysql://root:@localhost:3306/idiibi_fpa';
  if (fs.existsSync(envPath)) {
    const m = fs.readFileSync(envPath, 'utf8').match(/DATABASE_URL=["']?([^"'\n\r]+)/);
    if (m) dbUrl = m[1];
  }
  const url  = new URL(dbUrl);
  const host = url.hostname;
  const port = url.port || '3306';
  const user = url.username;
  const pass = url.password;
  const db   = url.pathname.replace('/', '');
  const pArg = pass ? `-p"${pass}"` : '';
  return { host, port, user, pArg, db };
}

function runCmd(cmd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    child_process.exec(cmd, { shell: 'cmd.exe', maxBuffer: 10 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) reject(new Error(stderr || err.message));
      else resolve(stdout);
    });
  });
}

function ensureBackupDir(): void {
  if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

// ─── Version helpers ──────────────────────────────────────────────────────────
function parseVer(v: string): number[] {
  return v.replace(/^v/, '').split('.').map(Number);
}

function isNewer(latest: string, current: string): boolean {
  const a = parseVer(latest);
  const b = parseVer(current);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] || 0) > (b[i] || 0)) return true;
    if ((a[i] || 0) < (b[i] || 0)) return false;
  }
  return false;
}

// ─── IPC ─────────────────────────────────────────────────────────────────────
ipcMain.on('win-minimize', () => mainWindow?.minimize());
ipcMain.on('win-maximize', () => mainWindow?.isMaximized() ? mainWindow.unmaximize() : mainWindow?.maximize());
ipcMain.on('win-close',    () => mainWindow?.hide());

// License
ipcMain.handle('get-hwid', () => machineIdSync(true));

ipcMain.handle('load-and-verify-license', () => {
  const hwid   = machineIdSync(true);
  const stored = loadLicenseString(app.getPath('userData'));
  if (!stored) return { valid: false, reason: 'No license found' };
  return verifyLicense(stored, hwid);
});

ipcMain.handle('activate-license', (_e, licenseString: string) => {
  const hwid   = machineIdSync(true);
  const result = verifyLicense(licenseString.trim(), hwid);
  if (result.valid) saveLicenseString(app.getPath('userData'), licenseString.trim());
  return result;
});

ipcMain.handle('deactivate-license', () => {
  deleteLicenseFile(app.getPath('userData'));
  listenersAttached = false;
  return { success: true };
});

ipcMain.handle('get-license-info', () => {
  const hwid   = machineIdSync(true);
  const stored = loadLicenseString(app.getPath('userData'));
  if (!stored) return null;
  const result = verifyLicense(stored, hwid);
  return result.valid ? result.license : null;
});

// Server
ipcMain.handle('server-start',  () => { startServer(); return { ok: true }; });
ipcMain.handle('server-stop',   () => { stopServer();  return { ok: true }; });
ipcMain.handle('server-status', () => ({
  running: !!(serverProcess && !serverProcess.killed),
  port: SERVER_PORT,
  uptime: serverStartTime ? Math.floor((Date.now() - serverStartTime) / 1000) : 0,
}));
ipcMain.handle('get-autostart',  () => getAutoStart());
ipcMain.handle('set-autostart',  (_e, e: boolean) => { setAutoStart(e); return { ok: true }; });
ipcMain.handle('open-app',       () => shell.openExternal(`http://localhost:${SERVER_PORT}`));
ipcMain.handle('get-listeners-attached', () => listenersAttached);
ipcMain.handle('set-listeners-attached', () => { listenersAttached = true; });

// Config
ipcMain.handle('get-config', () => loadConfig());
ipcMain.handle('save-config', (_e, cfg: AppConfig) => { saveConfig(cfg); return { ok: true }; });
ipcMain.handle('get-backend-dir', () => resolveBackendDir());
ipcMain.handle('pick-backend-dir', async () => {
  const { filePaths } = await dialog.showOpenDialog(mainWindow!, {
    title: 'Select Backend Folder',
    properties: ['openDirectory'],
  });
  if (!filePaths.length) return null;
  saveConfig({ backendDir: filePaths[0] });
  return filePaths[0];
});
ipcMain.handle('get-app-version', () => APP_VERSION);

// Database
ipcMain.handle('db-backup', async () => {
  try {
    ensureBackupDir();
    const { host, port, user, pArg, db } = getDbParams();
    const ts   = new Date().toISOString().replace(/[:.]/g, '-');
    const file = path.join(BACKUP_DIR, `backup-${ts}.sql`);
    await runCmd(`mysqldump -h${host} -P${port} -u${user} ${pArg} ${db} > "${file}"`);
    return { success: true, file };
  } catch (e: any) { return { success: false, message: e.message }; }
});

ipcMain.handle('db-export', async () => {
  const { filePath } = await dialog.showSaveDialog(mainWindow!, {
    title: 'Export Database',
    defaultPath: `idiibi-fpa-export-${new Date().toISOString().split('T')[0]}.sql`,
    filters: [{ name: 'SQL Files', extensions: ['sql'] }],
  });
  if (!filePath) return { success: false, message: 'Cancelled' };
  try {
    const { host, port, user, pArg, db } = getDbParams();
    await runCmd(`mysqldump -h${host} -P${port} -u${user} ${pArg} ${db} > "${filePath}"`);
    return { success: true, file: filePath };
  } catch (e: any) { return { success: false, message: e.message }; }
});

ipcMain.handle('db-restore', async () => {
  const { filePaths } = await dialog.showOpenDialog(mainWindow!, {
    title: 'Restore Database from SQL file',
    filters: [{ name: 'SQL Files', extensions: ['sql'] }],
    properties: ['openFile'],
  });
  if (!filePaths.length) return { success: false, message: 'Cancelled' };
  try {
    const { host, port, user, pArg, db } = getDbParams();
    await runCmd(`mysql -h${host} -P${port} -u${user} ${pArg} ${db} < "${filePaths[0]}"`);
    return { success: true };
  } catch (e: any) { return { success: false, message: e.message }; }
});

ipcMain.handle('db-delete', async () => {
  try {
    ensureBackupDir();
    const { host, port, user, pArg, db } = getDbParams();
    const ts   = new Date().toISOString().replace(/[:.]/g, '-');
    const file = path.join(BACKUP_DIR, `pre-delete-${ts}.sql`);
    await runCmd(`mysqldump -h${host} -P${port} -u${user} ${pArg} ${db} > "${file}"`);
    await runCmd(`mysql -h${host} -P${port} -u${user} ${pArg} -e "DROP DATABASE IF EXISTS \`${db}\`; CREATE DATABASE \`${db}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"`);
    const backendDir = resolveBackendDir();
    const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    await new Promise<void>((resolve, reject) => {
      const p = child_process.spawn(npmCmd, ['run', 'prisma:migrate:deploy'], { cwd: backendDir, shell: true });
      p.on('exit', (c) => c === 0 ? resolve() : reject(new Error(`Migration failed (code ${c})`)));
    });
    return { success: true, backupFile: file };
  } catch (e: any) { return { success: false, message: e.message }; }
});

ipcMain.handle('list-backups', () => {
  ensureBackupDir();
  return fs.readdirSync(BACKUP_DIR)
    .filter((f) => f.endsWith('.sql'))
    .map((f) => {
      const stat = fs.statSync(path.join(BACKUP_DIR, f));
      return { name: f, size: stat.size, mtime: stat.mtimeMs };
    })
    .sort((a, b) => b.mtime - a.mtime)
    .slice(0, 20);
});

ipcMain.handle('open-backup-dir', () => shell.openPath(BACKUP_DIR));

// Updates
ipcMain.handle('check-update', async () => {
  try {
    const https = await import('https');
    const data: string = await new Promise((resolve, reject) => {
      const req = https.get(
        `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`,
        { headers: { 'User-Agent': 'idiibi-fpa-launcher' } },
        (res) => {
          let body = '';
          res.on('data', (c: Buffer) => body += c.toString());
          res.on('end', () => resolve(body));
        },
      );
      req.on('error', reject);
      req.setTimeout(8000, () => { req.destroy(); reject(new Error('timeout')); });
    });
    const release = JSON.parse(data);
    const latestTag = release.tag_name as string;
    const hasUpdate = isNewer(latestTag, APP_VERSION);
    return {
      hasUpdate,
      version: latestTag,
      current: APP_VERSION,
      url: release.html_url,
      notes: (release.body ?? '').slice(0, 600),
    };
  } catch {
    return { hasUpdate: false, current: APP_VERSION };
  }
});

ipcMain.handle('open-url',   (_e, url: string)  => shell.openExternal(url));
ipcMain.handle('copy-text',  (_e, text: string) => { clipboard.writeText(text); });

// ─── App lifecycle ────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  createWindow();
  createTray();

  // Auto-start server if configured
  mainWindow?.webContents.on('did-finish-load', () => {
    const cfg = loadConfig();
    if (cfg.autoStartServer) {
      setTimeout(() => startServer(), 1500);
    }
  });
});

app.on('window-all-closed', () => { /* stay in tray */ });
app.on('before-quit', () => stopServer());
