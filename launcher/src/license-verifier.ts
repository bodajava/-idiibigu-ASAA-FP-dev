/**
 * Offline license verification — uses embedded ECDSA public key.
 * The private key lives ONLY on idiibi's machines.
 * No internet required.
 */
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

// Public key embedded at build time — safe to ship with the app
const PUBLIC_KEY_PEM = `-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAENdiD3kroveTwEPwJKOnxpuFW3p5B
fk+4tQSyLoJC9SzWVY/OAdA6AqCgpBDDf+XE/ZnjvIlVCFLw+Jg/pe9yUg==
-----END PUBLIC KEY-----`;

export interface LicensePayload {
  hwid: string;           // machine ID this license is locked to
  customerName: string;
  customerEmail: string;
  plan: 'pro' | 'enterprise';
  issuedAt: string;       // ISO date
  expiresAt: string | null; // ISO date or null = lifetime
  notes?: string;
}

export interface VerifyResult {
  valid: boolean;
  reason?: string;
  license?: LicensePayload;
}

/**
 * Verify a license string (base64url-encoded signed payload).
 * Checks: signature validity, HWID match, expiry.
 */
export function verifyLicense(licenseString: string, currentHwid: string): VerifyResult {
  try {
    // License format: base64url(json payload) . base64url(signature)
    const parts = licenseString.trim().split('.');
    if (parts.length !== 2) return { valid: false, reason: 'Invalid license format' };

    const [payloadB64, sigB64] = parts;
    const payloadJson = Buffer.from(payloadB64, 'base64url').toString('utf8');
    const signature   = Buffer.from(sigB64, 'base64url');

    // Verify ECDSA signature
    const verify = crypto.createVerify('SHA256');
    verify.update(payloadB64);
    const ok = verify.verify(PUBLIC_KEY_PEM, signature);
    if (!ok) return { valid: false, reason: 'Invalid license signature' };

    const payload: LicensePayload = JSON.parse(payloadJson);

    // Check HWID
    if (payload.hwid !== currentHwid) {
      return { valid: false, reason: 'License is locked to a different machine' };
    }

    // Check expiry
    if (payload.expiresAt) {
      if (new Date(payload.expiresAt) < new Date()) {
        return { valid: false, reason: 'License has expired' };
      }
    }

    return { valid: true, license: payload };
  } catch (e: any) {
    return { valid: false, reason: `License parse error: ${e?.message}` };
  }
}

// ─── Local persistence ────────────────────────────────────────────────────────
const LICENSE_FILE_NAME = 'idiibi-license.txt';

export function getLicensePath(userDataDir: string): string {
  return path.join(userDataDir, LICENSE_FILE_NAME);
}

export function saveLicenseString(userDataDir: string, licenseString: string): void {
  fs.writeFileSync(getLicensePath(userDataDir), licenseString.trim(), 'utf8');
}

export function loadLicenseString(userDataDir: string): string | null {
  const p = getLicensePath(userDataDir);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, 'utf8').trim() || null;
}

export function deleteLicenseFile(userDataDir: string): void {
  const p = getLicensePath(userDataDir);
  try { fs.unlinkSync(p); } catch { /* ignore */ }
}
