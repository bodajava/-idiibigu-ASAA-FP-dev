import { app, BrowserWindow, ipcMain, clipboard, dialog } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import * as crypto from 'crypto';

// Admin tool — idiibi internal use only
// Requires idiibi-private.pem to generate keys

// Pem search order: appData folder → next to exe → dev root
function findPemPath(): string {
  const candidates = app.isPackaged
    ? [
        path.join(app.getPath('appData'), 'idiibi-admin', 'idiibi-private.pem'),
        path.join(path.dirname(app.getPath('exe')), 'idiibi-private.pem'),
      ]
    : [path.join(__dirname, '..', 'idiibi-private.pem')];
  return candidates.find(p => fs.existsSync(p)) ?? candidates[0];
}

const PRIVATE_KEY_PATH = findPemPath();
const LOG_DIR  = app.isPackaged
  ? path.join(app.getPath('appData'), 'idiibi-admin')
  : path.join(__dirname, '..', 'tools');
const LOG_FILE = path.join(LOG_DIR, 'issued-licenses.json');
const PUBLIC_KEY_PEM = `-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAENdiD3kroveTwEPwJKOnxpuFW3p5B
fk+4tQSyLoJC9SzWVY/OAdA6AqCgpBDDf+XE/ZnjvIlVCFLw+Jg/pe9yUg==
-----END PUBLIC KEY-----`;
fs.mkdirSync(LOG_DIR, { recursive: true });

let win: BrowserWindow | null = null;

app.setName('idiibi License Manager');

function createWindow() {
  win = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0f172a',
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'admin-preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'idiibi License Manager',
    show: false,
  });

  win.loadFile(path.join(__dirname, '..', 'renderer', 'admin.html'));
  win.once('ready-to-show', () => win!.show());
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());

// ─── Window controls ──────────────────────────────────────────────────────────
ipcMain.on('win-min',   () => win?.minimize());
ipcMain.on('win-max',   () => win?.isMaximized() ? win.unmaximize() : win?.maximize());
ipcMain.on('win-close', () => app.quit());

// ─── Private key check ───────────────────────────────────────────────────────
ipcMain.handle('check-private-key', () => fs.existsSync(PRIVATE_KEY_PATH));

// ─── Generate license ─────────────────────────────────────────────────────────
ipcMain.handle('generate-license', (_e, dto: {
  hwid: string;
  customerName: string;
  customerEmail: string;
  plan: string;
  expiresAt: string | null;
  notes: string;
}) => {
  if (!fs.existsSync(PRIVATE_KEY_PATH)) {
    return { success: false, error: 'Private key not found: idiibi-private.pem' };
  }
  if (!dto.hwid || !dto.customerName) {
    return { success: false, error: 'HWID and Customer Name are required' };
  }

  try {
    const privateKey = fs.readFileSync(PRIVATE_KEY_PATH, 'utf8');

    const payload = {
      hwid:          dto.hwid.trim(),
      customerName:  dto.customerName.trim(),
      customerEmail: dto.customerEmail?.trim() || '',
      plan:          dto.plan || 'pro',
      issuedAt:      new Date().toISOString(),
      expiresAt:     dto.expiresAt ? new Date(dto.expiresAt + 'T23:59:59Z').toISOString() : null,
    };

    const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const sign = crypto.createSign('SHA256');
    sign.update(payloadB64);
    const signature = sign.sign(privateKey);
    const licenseKey = `${payloadB64}.${signature.toString('base64url')}`;

    // Save to log
    const existing: any[] = fs.existsSync(LOG_FILE)
      ? JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'))
      : [];
    existing.unshift({ ...payload, notes: dto.notes || '', generatedAt: new Date().toISOString(), licenseKey });
    fs.writeFileSync(LOG_FILE, JSON.stringify(existing, null, 2), 'utf8');

    return { success: true, licenseKey, payload };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
});

// ─── Verify license ───────────────────────────────────────────────────────────
ipcMain.handle('verify-license', (_e, licenseKey: string) => {
  try {
    const parts = licenseKey.trim().split('.');
    if (parts.length !== 2) return { valid: false, error: 'Invalid format' };

    const [payloadB64, sigB64] = parts;
    const verify = crypto.createVerify('SHA256');
    verify.update(payloadB64);
    const ok = verify.verify(PUBLIC_KEY_PEM, Buffer.from(sigB64, 'base64url'));
    if (!ok) return { valid: false, error: 'Signature invalid — tampered or forged' };

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    const expired = payload.expiresAt && new Date(payload.expiresAt) < new Date();

    return { valid: true, expired, payload };
  } catch (e: any) {
    return { valid: false, error: e.message };
  }
});

// ─── Load licenses ────────────────────────────────────────────────────────────
ipcMain.handle('load-licenses', () => {
  if (!fs.existsSync(LOG_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(LOG_FILE, 'utf8')); }
  catch { return []; }
});

// ─── Revoke license ───────────────────────────────────────────────────────────
ipcMain.handle('revoke-license', (_e, hwid: string) => {
  if (!fs.existsSync(LOG_FILE)) return;
  const list: any[] = JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'));
  const updated = list.map((l) => l.hwid === hwid ? { ...l, revoked: true } : l);
  fs.writeFileSync(LOG_FILE, JSON.stringify(updated, null, 2), 'utf8');
  return { success: true };
});

// ─── Copy to clipboard ────────────────────────────────────────────────────────
ipcMain.handle('copy-text', (_e, text: string) => { clipboard.writeText(text); });

// ─── Save license to file ─────────────────────────────────────────────────────
ipcMain.handle('save-license-file', async (_e, { licenseKey, customerName }: any) => {
  const safe = customerName.replace(/[^a-zA-Z0-9؀-ۿ]/g, '_').slice(0, 30);
  const { filePath } = await dialog.showSaveDialog(win!, {
    title: 'Save License File',
    defaultPath: `license-${safe}.txt`,
    filters: [{ name: 'License File', extensions: ['txt'] }],
  });
  if (!filePath) return;
  fs.writeFileSync(filePath, licenseKey, 'utf8');
  return { saved: true, filePath };
});
