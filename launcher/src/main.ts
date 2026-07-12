import { app, BrowserWindow, ipcMain, dialog, shell, Tray, Menu, nativeImage, clipboard } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import * as net from 'net';
import * as https from 'https';
import * as child_process from 'child_process';
import { machineIdSync } from 'node-machine-id';
import {
  verifyLicense,
  saveLicenseString,
  loadLicenseString,
  deleteLicenseFile,
} from './license-verifier';

// ─── Constants ────────────────────────────────────────────────────────────────
const APP_VERSION   = app.getVersion();
const GITHUB_REPO   = 'idiibigu/ASAA-FP-A';
const SERVER_PORT   = 3001;
const APP_URL       = `http://localhost:${SERVER_PORT}`;
const DB_PORT       = 3307;                 // embedded MariaDB port (avoids clashes with existing 3306)
const DB_NAME       = 'idiibi_fpa';
const DB_URL_EMBED  = `mysql://root:@127.0.0.1:${DB_PORT}/${DB_NAME}`;
const BACKUP_DIR    = path.join(app.getPath('documents'), 'idiibi-backups');
const CONFIG_FILE   = path.join(app.getPath('userData'), 'config.json');
const ENV_FILE      = path.join(app.getPath('userData'), 'backend.env');
const DB_DATA_DIR   = path.join(app.getPath('userData'), 'mariadb-data');
const CHROME_DL_URL = 'https://dl.google.com/chrome/install/latest/chrome_installer.exe';
const MARIADB_URL   = 'https://mariadb.org/download/';

// ─── Config ───────────────────────────────────────────────────────────────────
interface AppConfig {
  backendDir?: string;
  autoStartServer?: boolean;
  language?: 'en' | 'ar';
  /** Take an automatic backup every time the server starts (default: true) */
  backupOnStart?: boolean;
  /** Take an automatic backup every 24h while running (default: true) */
  dailyBackup?: boolean;
  /** How many backup files to keep before pruning the oldest (default: 30) */
  backupRetention?: number;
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
  const cfg = loadConfig();
  if (cfg.backendDir && fs.existsSync(path.join(cfg.backendDir, 'package.json'))) {
    return cfg.backendDir;
  }

  if (app.isPackaged) {
    const candidates: string[] = [path.join(process.resourcesPath, 'backend')];
    if (process.env.PORTABLE_EXECUTABLE_DIR) {
      candidates.push(path.join(process.env.PORTABLE_EXECUTABLE_DIR, 'backend'));
    }
    const exeDir = path.dirname(app.getPath('exe'));
    candidates.push(path.join(exeDir, 'backend'), path.join(exeDir, '..', 'backend'));

    for (const c of candidates) {
      if (fs.existsSync(path.join(c, 'package.json'))) return c;
    }
  }

  return path.join(__dirname, '..', '..', 'backend');
}

// ─── Embedded MariaDB ─────────────────────────────────────────────────────────
function resolveMariaDbDir(): string | null {
  const candidates = app.isPackaged
    ? [path.join(process.resourcesPath, 'mariadb')]
    : [path.join(__dirname, '..', 'mariadb-dist')];
  return candidates.find((c) => fs.existsSync(path.join(c, 'bin', 'mariadbd.exe'))) ?? null;
}

function dbClientCmds(): { mysql: string; dump: string } {
  const dir = resolveMariaDbDir();
  if (dir) {
    return {
      mysql: `"${path.join(dir, 'bin', 'mariadb.exe')}"`,
      dump:  `"${path.join(dir, 'bin', 'mariadb-dump.exe')}"`,
    };
  }
  return { mysql: 'mysql', dump: 'mysqldump' };
}

let dbProcess: child_process.ChildProcess | null = null;
let usingEmbeddedDb = false;

function execFileP(file: string, args: string[], opts: any = {}): Promise<string> {
  return new Promise((resolve, reject) => {
    child_process.execFile(file, args, { maxBuffer: 20 * 1024 * 1024, ...opts }, (err, stdout, stderr) => {
      if (err) reject(new Error(String(stderr || err.message)));
      else resolve(String(stdout));
    });
  });
}

async function waitForPort(host: string, port: number, timeoutMs: number): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await checkTcpPort(host, port, 1000)) return true;
    await new Promise((r) => setTimeout(r, 700));
  }
  return false;
}

async function ensureDbRunning(): Promise<{ ok: boolean; detail: string; embedded: boolean }> {
  const { host, port } = getDbHostPort();
  let embedded: boolean;
  let dbUrl: string;
  let startupDetail: string;

  // 1. Is the configured database already reachable? (external MySQL/MariaDB,
  //    or the embedded one still running from an earlier session in this
  //    process tree that never fully shut down.)
  if (await checkTcpPort(host, port, 1500)) {
    embedded = host === '127.0.0.1' && port === DB_PORT;
    usingEmbeddedDb = embedded;
    dbUrl = getConfiguredDbUrl();
    startupDetail = embedded
      ? `Embedded MariaDB online (port ${DB_PORT})`
      : `Database online (${host}:${port})`;
  } else {
    // 2. Embedded MariaDB available?
    const mariaDir = resolveMariaDbDir();
    if (!mariaDir) {
      return { ok: false, detail: `No database on ${host}:${port} and no embedded MariaDB`, embedded: false };
    }

    const mariadbd  = path.join(mariaDir, 'bin', 'mariadbd.exe');
    const installDb = path.join(mariaDir, 'bin', 'mariadb-install-db.exe');
    const firstRun  = !fs.existsSync(path.join(DB_DATA_DIR, 'mysql'));

    try {
      // 3. First run: initialize the data directory
      if (firstRun) {
        sendLog('Initializing embedded database (first run)…', 'info');
        fs.mkdirSync(DB_DATA_DIR, { recursive: true });
        await execFileP(installDb, [`--datadir=${DB_DATA_DIR}`], { cwd: mariaDir });
        sendLog('Data directory initialized', 'ok');
      }

      // 4. Start the server
      sendLog('Starting embedded MariaDB…', 'info');
      dbProcess = child_process.spawn(mariadbd, [
        `--datadir=${DB_DATA_DIR}`,
        `--port=${DB_PORT}`,
        '--bind-address=127.0.0.1',
        '--console',
      ], { detached: false, stdio: 'ignore', cwd: mariaDir });

      dbProcess.on('exit', (code) => {
        if (code !== null && code !== 0) sendLog(`Embedded MariaDB exited with code ${code}`, 'err');
        dbProcess = null;
      });

      const up = await waitForPort('127.0.0.1', DB_PORT, 30000);
      if (!up) return { ok: false, detail: 'Embedded MariaDB failed to start (timeout)', embedded: true };
      sendLog(`Embedded MariaDB running on port ${DB_PORT}`, 'ok');
    } catch (e: any) {
      sendLog(`Database init error: ${e.message}`, 'err');
      return { ok: false, detail: `Embedded MariaDB error: ${e.message}`, embedded: true };
    }

    embedded = true;
    usingEmbeddedDb = true;
    dbUrl = DB_URL_EMBED;
    startupDetail = `Embedded MariaDB online (port ${DB_PORT})`;
  }

  // 5. Schema sync — ALWAYS runs, regardless of which path above established
  //    connectivity. IMPORTANT: this must run for fresh installs, for
  //    existing installations being upgraded to a newer version, AND for a
  //    database that was already reachable (e.g. the embedded MariaDB
  //    surviving across app restarts) — an earlier version of this function
  //    returned early as soon as ANY database answered on the configured
  //    port, which skipped schema sync entirely and left upgraded installs
  //    permanently missing new tables/columns added by later releases
  //    (customer_sectors, products.deleted_at, etc.) — every query touching
  //    them kept failing with 500 errors even after "fixing" this once.
  //    `prisma db push` diffs the live database against schema.prisma and
  //    applies whatever's missing — everything on an empty DB, just the
  //    newest additions on an existing one — and is safe to run repeatedly
  //    (a no-op once already in sync).
  try {
    if (embedded) {
      const { mysql } = dbClientCmds();
      await runCmd(`${mysql} -h127.0.0.1 -P${DB_PORT} -uroot -e "CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"`);
    }
    const pushResult = await runPrismaDbPush(resolveBackendDir(), dbUrl);
    if (!pushResult.ok) {
      return { ok: false, detail: `Schema sync failed: ${pushResult.detail}`, embedded };
    }
    sendLog(pushResult.detail, 'ok');
    // Note: initial data (company + admin account) is created by the
    // in-app setup wizard (/setup) — no automatic demo seed anymore.
  } catch (e: any) {
    return { ok: false, detail: `Schema sync error: ${e.message}`, embedded };
  }

  return { ok: true, detail: startupDetail, embedded };
}

function stopDb(): void {
  if (!dbProcess) return;
  const dir = resolveMariaDbDir();
  try {
    if (dir) {
      child_process.execSync(
        `"${path.join(dir, 'bin', 'mariadb-admin.exe')}" -h127.0.0.1 -P${DB_PORT} -uroot shutdown`,
        { timeout: 10000 },
      );
    } else {
      dbProcess.kill();
    }
  } catch {
    try { dbProcess.kill(); } catch {}
  }
  dbProcess = null;
  usingEmbeddedDb = false;
}

// ─── Chrome detection & launch ────────────────────────────────────────────────
function findChrome(): string | null {
  const candidates = [
    path.join(process.env['ProgramFiles'] || 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(process.env['LOCALAPPDATA'] || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  ];
  return candidates.find((c) => fs.existsSync(c)) ?? null;
}

function openAppInBrowser(): void {
  const chrome = findChrome();
  if (chrome) {
    // --app opens a standalone PWA-style window (no tabs/address bar) with its
    // own profile-scoped shortcut identity — the closest thing to a forced
    // PWA install that can be driven from outside the browser.
    child_process.spawn(chrome, [`--app=${APP_URL}`], { detached: true, stdio: 'ignore' }).unref();
  } else {
    shell.openExternal(APP_URL);
  }
}

// ─── Download helper (follows redirects) ──────────────────────────────────────
function downloadFile(url: string, dest: string, redirects = 0): Promise<void> {
  return new Promise((resolve, reject) => {
    if (redirects > 5) return reject(new Error('Too many redirects'));
    const file = fs.createWriteStream(dest);
    https.get(url, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        file.close();
        fs.unlinkSync(dest);
        return resolve(downloadFile(res.headers.location, dest, redirects + 1));
      }
      if (res.statusCode !== 200) {
        file.close();
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', (err) => {
      file.close();
      try { fs.unlinkSync(dest); } catch {}
      reject(err);
    });
  });
}

// ─── TCP helpers ──────────────────────────────────────────────────────────────
function checkTcpPort(host: string, port: number, timeoutMs = 2500): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    const done = (ok: boolean) => { try { socket.destroy(); } catch {} resolve(ok); };
    socket.setTimeout(timeoutMs);
    socket.on('connect', () => done(true));
    socket.on('error',   () => done(false));
    socket.on('timeout', () => done(false));
  });
}

/** Single source of truth for the currently-configured DATABASE_URL. */
function getConfiguredDbUrl(): string {
  const src = fs.existsSync(ENV_FILE) ? ENV_FILE : path.join(resolveBackendDir(), '.env');
  if (fs.existsSync(src)) {
    const m = fs.readFileSync(src, 'utf8').match(/DATABASE_URL=["']?([^"'\r\n]+)/);
    if (m) return m[1].trim();
  }
  return DB_URL_EMBED;
}

function getDbHostPort(): { host: string; port: number } {
  try {
    const u = new URL(getConfiguredDbUrl());
    return { host: u.hostname || '127.0.0.1', port: Number(u.port) || 3306 };
  } catch {
    return { host: '127.0.0.1', port: DB_PORT };
  }
}

// ─── State ────────────────────────────────────────────────────────────────────
let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let serverProcess: child_process.ChildProcess | null = null;
let serverStartTime: number | null = null;
let listenersAttached = false;
let browserOpened = false;

// ─── Window ───────────────────────────────────────────────────────────────────
function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1040,
    height: 720,
    minWidth: 860,
    minHeight: 620,
    resizable: true,
    frame: false,
    backgroundColor: '#0b1120',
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
    { label: usingEmbeddedDb ? '🟢 Embedded DB Running' : '⚪ Embedded DB Idle', enabled: false },
    {
      label: running ? 'Stop Server' : 'Start Server',
      click: () => running ? stopServer() : startServer(),
    },
    { type: 'separator' },
    { label: 'Open Launcher', click: () => mainWindow?.show() },
    { label: 'Open App in Browser', click: () => openAppInBrowser() },
    { type: 'separator' },
    { label: 'Quit', click: () => { stopServer(); stopDb(); app.exit(0); } },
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

function ensureEnvFile(backendDir: string): void {
  if (fs.existsSync(ENV_FILE)) return;
  const crypto = require('crypto');
  const rand = (n: number) => crypto.randomBytes(n).toString('hex');

  // Default: embedded MariaDB when bundled, else the bundled backend .env, else localhost:3306
  let dbUrl = resolveMariaDbDir() ? DB_URL_EMBED : 'mysql://root:@localhost:3306/idiibi_fpa';
  if (!resolveMariaDbDir()) {
    const bundledEnv = path.join(backendDir, '.env');
    if (fs.existsSync(bundledEnv)) {
      const m = fs.readFileSync(bundledEnv, 'utf8').match(/DATABASE_URL=([^\r\n]+)/);
      if (m) dbUrl = m[1].trim();
    }
  }

  const envContent = [
    `DATABASE_URL=${dbUrl}`,
    `PORT=${SERVER_PORT}`,
    `NODE_ENV=production`,
    `DEPLOY_VIEWS=true`,
    `JWT_SECRET=${rand(32)}`,
    `JWT_REFRESH_SECRET=${rand(32)}`,
    `ENCRYPTION_KEY=${rand(32)}`,
    `FRONTEND_URL=${APP_URL}`,
    `EXCHANGE_RATE_PROVIDER=fastforex`,
    `EXCHANGE_RATE_API_KEY=a5c822d495-4de0a18bf0-th94vf`,
    `EXCHANGE_RATE_BASE_URL=https://api.fastforex.io`,
  ].join('\n');
  fs.mkdirSync(path.dirname(ENV_FILE), { recursive: true });
  fs.writeFileSync(ENV_FILE, envContent, 'utf8');
  sendLog('Created backend.env with secure secrets and exchange rate configuration', 'ok');
}

async function startServer(): Promise<void> {
  if (serverProcess && !serverProcess.killed) {
    sendStatus(true);
    return;
  }

  // Port-conflict guard: another process already owns the app port
  if (await checkTcpPort('127.0.0.1', SERVER_PORT, 1000)) {
    sendLog(`Port ${SERVER_PORT} is already in use by another application.`, 'err');
    sendLog('Close the conflicting program (or a previous copy of this server) and try again.', 'err');
    sendStatus(false);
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

  ensureEnvFile(backendDir);

  // Make sure a database is available (starts embedded MariaDB when needed)
  const db = await ensureDbRunning();
  if (!db.ok) {
    sendLog(db.detail, 'err');
    sendStatus(false);
    return;
  }

  sendLog('Starting server…');

  // Load env vars from user env file
  const extraEnv: Record<string, string> = {};
  for (const line of fs.readFileSync(ENV_FILE, 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m) extraEnv[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
  }

  // When the embedded DB is active, force the embedded connection string
  if (usingEmbeddedDb) extraEnv['DATABASE_URL'] = DB_URL_EMBED;

  // Always deploy database views on startup (dashboard queries depend on them;
  // in NODE_ENV=production the backend skips them unless DEPLOY_VIEWS=true)
  extraEnv['DEPLOY_VIEWS'] = 'true';

  // Point backend at the bundled frontend
  const frontendOut = path.join(backendDir, 'frontend');
  if (fs.existsSync(frontendOut) && !extraEnv['FRONTEND_PATH']) {
    extraEnv['FRONTEND_PATH'] = frontendOut;
  }

  sendLog(`Runtime: built-in Node ${process.versions.node}`, 'info');
  sendLog(`Backend: ${backendDir}`, 'info');

  browserOpened = false;
  serverProcess = child_process.spawn(process.execPath, [entryPoint], {
    cwd: backendDir,
    env: {
      ...process.env,
      ...extraEnv,
      ELECTRON_RUN_AS_NODE: '1',
      NODE_ENV: 'production',
      PORT: String(SERVER_PORT),
    },
    detached: false,
  });

  const onServerReady = () => {
    if (!serverStartTime) serverStartTime = Date.now();
    sendStatus(true);
    updateTrayMenu();
    if (!browserOpened) {
      browserOpened = true;
      openAppInBrowser();
      // Automatic safety backup on every launch + daily schedule
      if (loadConfig().backupOnStart !== false) void autoBackup('start');
      scheduleDailyBackup();
    }
  };

  serverProcess.stdout?.on('data', (data: Buffer) => {
    const line = data.toString().trim();
    if (!line) return;
    sendLog(line, 'ok');
    if (line.includes('successfully started') || line.includes('listening') || line.includes('Application is running')) {
      onServerReady();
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
    if (code !== null && code !== 0) {
      sendLog(`Server exited with code ${code}`, 'err');
    }
    serverProcess = null;
    serverStartTime = null;
    sendStatus(false);
    updateTrayMenu();
  });

  // Fallback: poll the HTTP port in case stdout signal was missed
  let attempts = 0;
  const poll = setInterval(async () => {
    attempts++;
    if (!serverProcess || serverProcess.killed || attempts > 30) { clearInterval(poll); return; }
    const up = await checkTcpPort('127.0.0.1', SERVER_PORT, 1000);
    if (up) {
      clearInterval(poll);
      onServerReady();
    }
  }, 1000);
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

// ─── Auto-start with Windows ─────────────────────────────────────────────────
function setAutoStart(enable: boolean): void {
  app.setLoginItemSettings({
    openAtLogin: enable,
    name: 'idiibi FPA Launcher',
    args: enable ? ['--hidden'] : [],
  });
}

function getAutoStart(): boolean {
  return app.getLoginItemSettings().openAtLogin;
}

// ─── Database tools ───────────────────────────────────────────────────────────
function getDbParams() {
  const dbUrl = usingEmbeddedDb ? DB_URL_EMBED : getConfiguredDbUrl();
  const url  = new URL(dbUrl);
  const host = url.hostname;
  const port = url.port || '3306';
  const user = url.username;
  const pass = url.password;
  const db   = url.pathname.replace('/', '');
  const pArg = pass ? `-p"${pass}"` : '';
  return { host, port, user, pArg, db, dbUrl };
}

function runCmd(cmd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    child_process.exec(cmd, { shell: 'cmd.exe', maxBuffer: 10 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) reject(new Error(stderr || err.message));
      else resolve(stdout);
    });
  });
}

/**
 * Syncs the target database's structure to match prisma/schema.prisma using
 * `prisma db push`, via the `prisma` CLI bundled in backendDir/node_modules
 * (ships as a production dependency specifically for this). Uses Electron's
 * built-in Node runtime — no system Node.js required.
 *
 * Why `db push` instead of `migrate deploy`: this project's databases were
 * historically bootstrapped from a raw schema.sql dump with no Prisma
 * migration history table, so `migrate deploy` refuses to run against them
 * (P3005 "database schema is not empty"). `db push` does a direct structural
 * diff against the live database instead of relying on migration history, so
 * it works uniformly for brand-new, legacy, and up-to-date databases alike —
 * applying only the additive changes actually needed. Idempotent: a no-op
 * when already in sync. `ai_settings` and `org_settings` (created ad hoc via
 * raw SQL elsewhere) are modeled in schema.prisma specifically so db push
 * never proposes dropping them.
 */
function runPrismaDbPush(backendDir: string, databaseUrl: string): Promise<{ ok: boolean; detail: string }> {
  const cliEntry = path.join(backendDir, 'node_modules', 'prisma', 'build', 'index.js');
  if (!fs.existsSync(cliEntry)) {
    return Promise.resolve({ ok: false, detail: 'prisma CLI not found in backend bundle' });
  }
  return new Promise((resolve) => {
    let output = '';
    let settled = false;
    const finish = (result: { ok: boolean; detail: string }) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      resolve(result);
    };

    const p = child_process.spawn(process.execPath, [cliEntry, 'db', 'push', '--accept-data-loss'], {
      cwd: backendDir,
      env: {
        ...process.env,
        ELECTRON_RUN_AS_NODE: '1',
        DATABASE_URL: databaseUrl,
        // This app runs fully offline/on-prem — disable Prisma's outbound
        // update-check/telemetry call. On a machine with no internet access
        // or a firewall blocking it, that call has been observed to crash
        // the CLI process with an unhandled promise rejection
        // ("node:internal/process/promises:394 triggerUncaughtException"),
        // which surfaced as "Database Service" failing on the boot screen.
        CHECKPOINT_DISABLE: '1',
        PRISMA_HIDE_UPDATE_MESSAGE: '1',
      },
    });
    p.stdout?.on('data', (d) => { output += d.toString(); });
    p.stderr?.on('data', (d) => { output += d.toString(); });
    p.on('exit', (code) => {
      if (code === 0) {
        finish({ ok: true, detail: 'Database schema is in sync' });
      } else {
        finish({ ok: false, detail: output.trim().slice(-500) || `exit code ${code}` });
      }
    });
    p.on('error', (err) => finish({ ok: false, detail: err.message }));

    // Defensive timeout: never let a hung/unresponsive CLI call block startup forever.
    const timeout = setTimeout(() => {
      try { p.kill(); } catch {}
      finish({ ok: false, detail: 'Schema sync timed out after 60s' });
    }, 60000);
  });
}

function ensureBackupDir(): void {
  if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

// ─── Automatic backups ────────────────────────────────────────────────────────
let dailyBackupTimer: NodeJS.Timeout | null = null;

/** Delete oldest backups beyond the configured retention count. */
function pruneBackups(): void {
  try {
    const keep = Math.max(1, loadConfig().backupRetention ?? 30);
    const files = fs.readdirSync(BACKUP_DIR)
      .filter((f) => f.endsWith('.sql'))
      .map((f) => ({ f, m: fs.statSync(path.join(BACKUP_DIR, f)).mtimeMs }))
      .sort((a, b) => b.m - a.m);
    for (const old of files.slice(keep)) {
      fs.unlinkSync(path.join(BACKUP_DIR, old.f));
      sendLog(`Pruned old backup: ${old.f}`, 'info');
    }
  } catch {}
}

async function autoBackup(reason: 'start' | 'daily'): Promise<void> {
  try {
    ensureBackupDir();
    const { host, port, user, pArg, db } = getDbParams();
    const { dump } = dbClientCmds();
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    const file = path.join(BACKUP_DIR, `auto-${reason}-${ts}.sql`);
    await runCmd(`${dump} -h${host} -P${port} -u${user} ${pArg} ${db} > "${file}"`);
    sendLog(`Automatic backup saved (${reason}): ${path.basename(file)}`, 'ok');
    pruneBackups();
  } catch (e: any) {
    sendLog(`Automatic backup failed: ${e.message}`, 'err');
  }
}

function scheduleDailyBackup(): void {
  if (dailyBackupTimer) clearInterval(dailyBackupTimer);
  if (loadConfig().dailyBackup === false) return;
  dailyBackupTimer = setInterval(() => { void autoBackup('daily'); }, 24 * 60 * 60 * 1000);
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

// Components / environment check
ipcMain.handle('check-components', async () => {
  const backendDir  = resolveBackendDir();
  const backendOk   = fs.existsSync(path.join(backendDir, 'dist', 'src', 'main.js'));
  const frontendDir = path.join(backendDir, 'frontend');
  const frontendOk  = fs.existsSync(path.join(frontendDir, 'index.html'));
  const mariaDir    = resolveMariaDbDir();
  const { host, port } = getDbHostPort();
  const dbUp        = await checkTcpPort(host, port, 1500) ||
                      (mariaDir ? await checkTcpPort('127.0.0.1', DB_PORT, 1000) : false);
  const chromePath  = findChrome();

  return {
    runtime:  { ok: true,        detail: `Built-in Node.js ${process.versions.node}` },
    backend:  { ok: backendOk,   detail: backendOk ? backendDir : 'Backend files not found' },
    frontend: { ok: frontendOk,  detail: frontendOk ? 'Web app bundled (v' + APP_VERSION + ')' : 'Frontend files not found' },
    database: {
      ok: dbUp || !!mariaDir,
      detail: dbUp ? `Database online (${host}:${port})`
            : mariaDir ? 'Embedded MariaDB bundled — will start automatically'
            : `No database on ${host}:${port}`,
      embedded: !!mariaDir,
    },
    chrome:   { ok: !!chromePath, detail: chromePath || 'Google Chrome not installed' },
  };
});

// Boot step: ensure database is running (starts + initializes embedded MariaDB)
ipcMain.handle('db-ensure', async () => ensureDbRunning());

ipcMain.handle('install-chrome', async () => {
  try {
    const dest = path.join(app.getPath('temp'), 'chrome_installer.exe');
    sendLog('Downloading Google Chrome installer…', 'info');
    await downloadFile(CHROME_DL_URL, dest);
    sendLog('Chrome installer downloaded — launching…', 'ok');
    await shell.openPath(dest);
    return { success: true };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
});

ipcMain.handle('open-mariadb-download', () => shell.openExternal(MARIADB_URL));

// Server
ipcMain.handle('server-start',  async () => { await startServer(); return { ok: true }; });
ipcMain.handle('server-stop',   () => { stopServer();  return { ok: true }; });
ipcMain.handle('server-status', () => ({
  running: !!(serverProcess && !serverProcess.killed),
  port: SERVER_PORT,
  uptime: serverStartTime ? Math.floor((Date.now() - serverStartTime) / 1000) : 0,
}));
ipcMain.handle('get-autostart',  () => getAutoStart());
ipcMain.handle('set-autostart',  (_e, e: boolean) => { setAutoStart(e); return { ok: true }; });
ipcMain.handle('open-app',       () => { openAppInBrowser(); });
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

// Database tools
ipcMain.handle('db-backup', async () => {
  try {
    ensureBackupDir();
    const { host, port, user, pArg, db } = getDbParams();
    const { dump } = dbClientCmds();
    const ts   = new Date().toISOString().replace(/[:.]/g, '-');
    const file = path.join(BACKUP_DIR, `backup-${ts}.sql`);
    await runCmd(`${dump} -h${host} -P${port} -u${user} ${pArg} ${db} > "${file}"`);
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
    const { dump } = dbClientCmds();
    await runCmd(`${dump} -h${host} -P${port} -u${user} ${pArg} ${db} > "${filePath}"`);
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
    const { mysql } = dbClientCmds();
    await runCmd(`${mysql} -h${host} -P${port} -u${user} ${pArg} ${db} < "${filePaths[0]}"`);
    return { success: true };
  } catch (e: any) { return { success: false, message: e.message }; }
});

ipcMain.handle('db-delete', async () => {
  try {
    ensureBackupDir();
    const { host, port, user, pArg, db, dbUrl } = getDbParams();
    const { mysql, dump } = dbClientCmds();
    const ts   = new Date().toISOString().replace(/[:.]/g, '-');
    const file = path.join(BACKUP_DIR, `pre-delete-${ts}.sql`);
    await runCmd(`${dump} -h${host} -P${port} -u${user} ${pArg} ${db} > "${file}"`);
    await runCmd(`${mysql} -h${host} -P${port} -u${user} ${pArg} -e "DROP DATABASE IF EXISTS \`${db}\`; CREATE DATABASE \`${db}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"`);
    // Rebuild the full current schema on the (now-empty) target database —
    // whichever database that actually is (embedded or external).
    const pushResult = await runPrismaDbPush(resolveBackendDir(), dbUrl);
    if (!pushResult.ok) {
      return { success: false, message: `Database wiped but schema rebuild failed: ${pushResult.detail}` };
    }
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
    .slice(0, 50);
});

ipcMain.handle('open-backup-dir', () => shell.openPath(BACKUP_DIR));

// Save the launcher session log to a file chosen by the user
ipcMain.handle('save-logs', async (_e, text: string) => {
  const { filePath } = await dialog.showSaveDialog(mainWindow!, {
    title: 'Save Launcher Log',
    defaultPath: `idiibi-launcher-log-${new Date().toISOString().split('T')[0]}.txt`,
    filters: [{ name: 'Text Files', extensions: ['txt'] }],
  });
  if (!filePath) return { success: false, message: 'Cancelled' };
  try {
    fs.writeFileSync(filePath, String(text ?? ''), 'utf8');
    return { success: true, file: filePath };
  } catch (e: any) { return { success: false, message: e.message }; }
});

// Backup file management (name is validated to stay inside BACKUP_DIR)
function safeBackupPath(name: string): string | null {
  if (!/^[\w.\- ]+\.sql$/.test(name)) return null;
  const p = path.join(BACKUP_DIR, name);
  return p.startsWith(BACKUP_DIR) && fs.existsSync(p) ? p : null;
}

ipcMain.handle('delete-backup', (_e, name: string) => {
  const p = safeBackupPath(name);
  if (!p) return { success: false, message: 'Backup not found' };
  try {
    fs.unlinkSync(p);
    return { success: true };
  } catch (e: any) { return { success: false, message: e.message }; }
});

ipcMain.handle('restore-backup', async (_e, name: string) => {
  const p = safeBackupPath(name);
  if (!p) return { success: false, message: 'Backup not found' };
  try {
    const { host, port, user, pArg, db } = getDbParams();
    const { mysql } = dbClientCmds();
    await runCmd(`${mysql} -h${host} -P${port} -u${user} ${pArg} ${db} < "${p}"`);
    sendLog(`Database restored from ${name}`, 'ok');
    return { success: true };
  } catch (e: any) { return { success: false, message: e.message }; }
});

// Database maintenance: repair & optimize all tables via mariadb-check
ipcMain.handle('db-repair', async () => {
  try {
    const { host, port, user, pArg, db } = getDbParams();
    const dir = resolveMariaDbDir();
    const checkExe = dir
      ? `"${path.join(dir, 'bin', 'mariadb-check.exe')}"`
      : 'mysqlcheck';
    sendLog('Checking & repairing database tables…', 'info');
    const out = await runCmd(`${checkExe} -h${host} -P${port} -u${user} ${pArg} --auto-repair --check ${db}`);
    const lines = out.trim().split('\n');
    const issues = lines.filter((l) => !/\bOK\b\s*$/.test(l.trim()) && l.trim());
    sendLog(`Repair finished — ${lines.length} tables checked, ${issues.length ? issues.length + ' issues fixed/flagged' : 'all OK'}`, 'ok');
    return { success: true, checked: lines.length, issues: issues.slice(0, 20) };
  } catch (e: any) { return { success: false, message: e.message }; }
});

ipcMain.handle('db-optimize', async () => {
  try {
    const { host, port, user, pArg, db } = getDbParams();
    const dir = resolveMariaDbDir();
    const checkExe = dir
      ? `"${path.join(dir, 'bin', 'mariadb-check.exe')}"`
      : 'mysqlcheck';
    sendLog('Optimizing database tables…', 'info');
    const out = await runCmd(`${checkExe} -h${host} -P${port} -u${user} ${pArg} --optimize ${db}`);
    sendLog('Optimization finished', 'ok');
    return { success: true, output: out.split('\n').slice(0, 20).join('\n') };
  } catch (e: any) { return { success: false, message: e.message }; }
});

// Run a manual auto-style backup now (used by renderer settings test button)
ipcMain.handle('backup-now-auto', async () => { await autoBackup('start'); return { success: true }; });

// Updates
let updateAsset: { url: string; name: string; size: number } | null = null;

function downloadWithProgress(
  url: string,
  dest: string,
  onProgress: (pct: number, gotMb: number, totalMb: number) => void,
  redirects = 0,
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (redirects > 8) return reject(new Error('Too many redirects'));
    https.get(url, { headers: { 'User-Agent': 'idiibi-fpa-launcher', 'Accept': 'application/octet-stream' } }, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return resolve(downloadWithProgress(res.headers.location, dest, onProgress, redirects + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode}`)); }
      const total = Number(res.headers['content-length'] || 0);
      let got = 0;
      let lastPct = -1;
      const file = fs.createWriteStream(dest);
      res.on('data', (chunk: Buffer) => {
        got += chunk.length;
        if (total) {
          const pct = Math.round((got / total) * 100);
          if (pct !== lastPct) {
            lastPct = pct;
            onProgress(pct, got / 1048576, total / 1048576);
          }
        }
      });
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
      file.on('error', (e) => { try { fs.unlinkSync(dest); } catch {} reject(e); });
      res.on('error', reject);
    }).on('error', reject);
  });
}

function getJson(url: string): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      { headers: { 'User-Agent': 'idiibi-fpa-launcher', Accept: 'application/vnd.github+json' } },
      (res) => {
        let body = '';
        res.on('data', (c: Buffer) => body += c.toString());
        res.on('end', () => resolve({ status: res.statusCode || 0, body }));
      },
    );
    req.on('error', reject);
    req.setTimeout(8000, () => { req.destroy(); reject(new Error('timeout')); });
  });
}

ipcMain.handle('check-update', async () => {
  updateAsset = null;
  try {
    let release: any = null;

    const latest = await getJson(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`);
    if (latest.status === 200) {
      release = JSON.parse(latest.body);
    } else if (latest.status === 403) {
      return { hasUpdate: false, error: 'rate-limit', current: APP_VERSION };
    } else if (latest.status === 404) {
      const all = await getJson(`https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=10`);
      if (all.status === 200) {
        const releases: any[] = JSON.parse(all.body);
        release = releases.find((r) => !r.draft) ?? null;
      } else if (all.status === 403) {
        return { hasUpdate: false, error: 'rate-limit', current: APP_VERSION };
      }
    }

    if (!release) return { hasUpdate: false, current: APP_VERSION };
    const latestTag = release.tag_name as string;
    if (!latestTag) return { hasUpdate: false, current: APP_VERSION };
    const hasUpdate = isNewer(latestTag, APP_VERSION);

    // Find the launcher installer asset for in-app download
    const assets: any[] = release.assets || [];
    const asset = assets.find((a) => /(launcher|idiibifpa).*setup.*\.exe$/i.test(a.name))
               || assets.find((a) => /setup.*\.exe$/i.test(a.name));
    if (asset) {
      updateAsset = { url: asset.browser_download_url, name: asset.name, size: asset.size };
    }

    return {
      hasUpdate,
      version: latestTag,
      current: APP_VERSION,
      url: release.html_url,
      notes: (release.body ?? '').slice(0, 600),
      downloadable: !!updateAsset,
      assetName: updateAsset?.name ?? null,
      assetSizeMb: updateAsset ? Math.round(updateAsset.size / 1048576) : 0,
    };
  } catch {
    return { hasUpdate: false, current: APP_VERSION };
  }
});

// Download the new installer with progress, then launch it and quit
ipcMain.handle('download-update', async () => {
  if (!updateAsset) return { success: false, message: 'No downloadable update — run Check for Updates first' };
  try {
    const dest = path.join(app.getPath('temp'), updateAsset.name);
    sendLog(`Downloading update: ${updateAsset.name}…`, 'info');
    await downloadWithProgress(updateAsset.url, dest, (pct, gotMb, totalMb) => {
      mainWindow?.webContents.send('update-progress', { pct, gotMb: Math.round(gotMb), totalMb: Math.round(totalMb) });
    });
    sendLog('Update downloaded — launching installer…', 'ok');
    mainWindow?.webContents.send('update-progress', { pct: 100, done: true });

    // Launch the installer and close the launcher so files can be replaced
    child_process.spawn(dest, [], { detached: true, stdio: 'ignore', shell: true }).unref();
    setTimeout(() => {
      stopServer();
      stopDb();
      app.exit(0);
    }, 1200);
    return { success: true };
  } catch (e: any) {
    mainWindow?.webContents.send('update-progress', { pct: 0, error: e.message });
    return { success: false, message: e.message };
  }
});

ipcMain.handle('open-url',   (_e, url: string)  => shell.openExternal(url));
ipcMain.handle('copy-text',  (_e, text: string) => { clipboard.writeText(text); });

// ─── App lifecycle ────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  createWindow();
  createTray();

  const isHidden = process.argv.includes('--hidden');
  if (isHidden) {
    // Started with Windows: launch server silently, keep window hidden
    mainWindow?.webContents.on('did-finish-load', () => {
      mainWindow?.hide();
      setTimeout(() => startServer(), 1500);
    });
  }
  // Normal launch: renderer drives the boot sequence (license → checks → server)
});

app.on('window-all-closed', () => { /* stay in tray */ });
app.on('before-quit', () => { stopServer(); stopDb(); });
