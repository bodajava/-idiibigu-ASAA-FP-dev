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
  LicensePayload,
} from './license-verifier';

// ─── Constants ────────────────────────────────────────────────────────────────
const GITHUB_REPO = 'idiibigu/ASAA-FP-A';
const BACKEND_DIR = path.join(__dirname, '..', '..', 'backend');
const BACKUP_DIR  = path.join(app.getPath('documents'), 'idiibi-backups');

// ─── State ────────────────────────────────────────────────────────────────────
let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let serverProcess: child_process.ChildProcess | null = null;
const serverPort = 3001;

// ─── Window ───────────────────────────────────────────────────────────────────
function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 680,
    minWidth: 800,
    minHeight: 600,
    resizable: true,
    frame: false,
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: path.join(__dirname, '..', 'assets', 'icon.ico'),
    title: 'idiibi FPA Launcher',
    show: false,
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
  mainWindow.once('ready-to-show', () => mainWindow!.show());
  mainWindow.on('close', (e) => { e.preventDefault(); mainWindow!.hide(); });
}

// ─── Tray ─────────────────────────────────────────────────────────────────────
function createTray(): void {
  const iconPath = path.join(__dirname, '..', 'assets', 'tray.ico');
  const img = fs.existsSync(iconPath)
    ? nativeImage.createFromPath(iconPath)
    : nativeImage.createEmpty();
  tray = new Tray(img);
  tray.setToolTip('idiibi FPA Launcher');
  updateTrayMenu();
  tray.on('double-click', () => mainWindow?.show());
}

function updateTrayMenu(): void {
  if (!tray) return;
  const running = serverProcess !== null && !serverProcess.killed;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'idiibi FPA Launcher', enabled: false },
    { type: 'separator' },
    { label: running ? '🟢 Server Running' : '🔴 Server Stopped', enabled: false },
    { label: running ? 'Stop Server' : 'Start Server', click: () => running ? stopServer() : startServer() },
    { type: 'separator' },
    { label: 'Open', click: () => mainWindow?.show() },
    { label: 'Quit', click: () => { stopServer(); app.exit(0); } },
  ]));
}

// ─── Server ───────────────────────────────────────────────────────────────────
function sendLog(msg: string, level: 'info' | 'ok' | 'err' = 'info'): void {
  mainWindow?.webContents.send('server-log', { msg, level });
}

function startServer(): void {
  if (serverProcess && !serverProcess.killed) {
    mainWindow?.webContents.send('server-status', { running: true, port: serverPort });
    return;
  }

  sendLog('Starting server…');

  // Read .env from backend to pass environment variables
  const envPath = path.join(BACKEND_DIR, '.env');
  const extraEnv: Record<string, string> = {};
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m) extraEnv[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }

  const entryPoint = path.join(BACKEND_DIR, 'dist', 'src', 'main.js');
  serverProcess = child_process.spawn(
    process.execPath,   // use same node binary
    [entryPoint],
    {
      cwd: BACKEND_DIR,
      env: {
        ...process.env,
        ...extraEnv,
        NODE_ENV: 'production',
        CORS_ORIGIN: 'http://localhost:3000',
        PORT: String(serverPort),
      },
      detached: false,
    },
  );

  serverProcess.stdout?.on('data', (data: Buffer) => {
    const line = data.toString().trim();
    if (line) {
      sendLog(line, 'ok');
      // Detect successful startup
      if (line.includes('Nest application successfully started') || line.includes(`listening on`)) {
        mainWindow?.webContents.send('server-status', { running: true, port: serverPort });
        updateTrayMenu();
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
    mainWindow?.webContents.send('server-status', { running: false });
    updateTrayMenu();
  });

  serverProcess.on('exit', (code) => {
    sendLog(`Server stopped (exit ${code ?? '?'})`, code === 0 ? 'info' : 'err');
    serverProcess = null;
    mainWindow?.webContents.send('server-status', { running: false });
    updateTrayMenu();
  });

  // Optimistic UI update — will be confirmed/corrected by stdout detection above
  setTimeout(() => {
    if (serverProcess && !serverProcess.killed) {
      mainWindow?.webContents.send('server-status', { running: true, port: serverPort });
      updateTrayMenu();
    }
  }, 3000);
}

function stopServer(): void {
  if (!serverProcess || serverProcess.killed) return;
  sendLog('Stopping server…');
  serverProcess.kill('SIGTERM');
  // Force kill after 3s if still alive
  setTimeout(() => { try { serverProcess?.kill('SIGKILL'); } catch {} }, 3000);
  serverProcess = null;
  updateTrayMenu();
  mainWindow?.webContents.send('server-status', { running: false });
}

// ─── Auto-start ───────────────────────────────────────────────────────────────
function setAutoStart(enable: boolean): void {
  const appExe = app.getPath('exe');
  const key = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run';
  if (enable) {
    child_process.execSync(`reg add "${key}" /v "idiibi FPA Launcher" /t REG_SZ /d "${appExe}" /f`);
  } else {
    try { child_process.execSync(`reg delete "${key}" /v "idiibi FPA Launcher" /f`, { shell: 'cmd.exe' }); } catch { /* ignore */ }
  }
}

function getAutoStart(): boolean {
  try {
    child_process.execSync('reg query "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" /v "idiibi FPA Launcher"');
    return true;
  } catch { return false; }
}

// ─── Database ─────────────────────────────────────────────────────────────────
function getDbParams() {
  const envPath = path.join(BACKEND_DIR, '.env');
  let dbUrl = 'mysql://root:@localhost:3306/idiibi_fpa';
  if (fs.existsSync(envPath)) {
    const env = fs.readFileSync(envPath, 'utf8');
    const m = env.match(/DATABASE_URL=["']?([^"'\n]+)["']?/);
    if (m) dbUrl = m[1];
  }
  const url   = new URL(dbUrl);
  const host  = url.hostname;
  const port  = url.port || '3306';
  const user  = url.username;
  const pass  = url.password;
  const db    = url.pathname.replace('/', '');
  const pArg  = pass ? `-p${pass}` : '';
  return { host, port, user, pArg, db };
}

function runCmd(cmd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    child_process.exec(cmd, { shell: 'cmd.exe' }, (err, stdout, stderr) => {
      if (err) reject(new Error(stderr || err.message));
      else resolve(stdout);
    });
  });
}

function ensureBackupDir(): void {
  if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

// ─── IPC ─────────────────────────────────────────────────────────────────────
// Window controls
ipcMain.on('win-minimize', () => mainWindow?.minimize());
ipcMain.on('win-maximize', () => mainWindow?.isMaximized() ? mainWindow.unmaximize() : mainWindow?.maximize());
ipcMain.on('win-close',    () => mainWindow?.hide());

// License (offline)
ipcMain.handle('get-hwid', () => machineIdSync(true));

ipcMain.handle('load-and-verify-license', () => {
  const hwid = machineIdSync(true);
  const stored = loadLicenseString(app.getPath('userData'));
  if (!stored) return { valid: false, reason: 'No license found' };
  return verifyLicense(stored, hwid);
});

ipcMain.handle('activate-license', (_e, licenseString: string) => {
  const hwid = machineIdSync(true);
  const result = verifyLicense(licenseString, hwid);
  if (result.valid) {
    saveLicenseString(app.getPath('userData'), licenseString);
  }
  return result;
});

ipcMain.handle('deactivate-license', () => {
  deleteLicenseFile(app.getPath('userData'));
  return { success: true };
});

ipcMain.handle('get-license-info', () => {
  const hwid = machineIdSync(true);
  const stored = loadLicenseString(app.getPath('userData'));
  if (!stored) return null;
  const result = verifyLicense(stored, hwid);
  return result.valid ? result.license : null;
});

// Server
ipcMain.handle('server-start',  () => { startServer(); return { running: true }; });
ipcMain.handle('server-stop',   () => { stopServer();  return { running: false }; });
ipcMain.handle('server-status', () => ({ running: !!(serverProcess && !serverProcess.killed), port: serverPort }));
ipcMain.handle('get-autostart', () => getAutoStart());
ipcMain.handle('set-autostart', (_e, enable: boolean) => { setAutoStart(enable); return { success: true }; });
ipcMain.handle('open-app',      () => shell.openExternal('http://localhost:3000'));

// Backup / Export / Restore / Delete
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
    defaultPath: `idiibi-fpa-export-${Date.now()}.sql`,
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
    title: 'Restore Database',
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
    // Auto-backup first
    ensureBackupDir();
    const { host, port, user, pArg, db } = getDbParams();
    const ts   = new Date().toISOString().replace(/[:.]/g, '-');
    const file = path.join(BACKUP_DIR, `pre-delete-${ts}.sql`);
    await runCmd(`mysqldump -h${host} -P${port} -u${user} ${pArg} ${db} > "${file}"`);
    // Drop and recreate DB
    await runCmd(`mysql -h${host} -P${port} -u${user} ${pArg} -e "DROP DATABASE IF EXISTS \`${db}\`; CREATE DATABASE \`${db}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"`);
    // Re-run Prisma migrations
    const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    await new Promise<void>((resolve, reject) => {
      const p = child_process.spawn(npmCmd, ['run', 'prisma:migrate:deploy'], { cwd: BACKEND_DIR, shell: true });
      p.on('exit', (code) => code === 0 ? resolve() : reject(new Error(`Migration exited with code ${code}`)));
    });
    return { success: true, backupFile: file };
  } catch (e: any) { return { success: false, message: e.message }; }
});

ipcMain.handle('list-backups', () => {
  ensureBackupDir();
  return fs.readdirSync(BACKUP_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .reverse()
    .slice(0, 20);
});

// Update check (GitHub releases, best-effort when internet available)
ipcMain.handle('check-update', async () => {
  try {
    const https = await import('https');
    const data: string = await new Promise((resolve, reject) => {
      const req = https.get(
        `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`,
        { headers: { 'User-Agent': 'idiibi-fpa-launcher' } },
        (res) => {
          let body = '';
          res.on('data', (c: string) => body += c);
          res.on('end', () => resolve(body));
        },
      );
      req.on('error', reject);
      req.setTimeout(5000, () => reject(new Error('timeout')));
    });
    const release = JSON.parse(data);
    return { hasUpdate: true, version: release.tag_name, url: release.html_url, notes: release.body ?? '' };
  } catch {
    return { hasUpdate: false };
  }
});

ipcMain.handle('open-url',   (_e, url: string)  => shell.openExternal(url));
ipcMain.handle('copy-text', (_e, text: string) => { clipboard.writeText(text); });

// ─── App lifecycle ────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  createWindow();
  createTray();
});
app.on('window-all-closed', () => { /* stay in tray */ });
app.on('before-quit', () => stopServer());
