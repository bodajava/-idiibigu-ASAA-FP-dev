#!/usr/bin/env node
/**
 * idiibi License Key Generator
 * ══════════════════════════════════════════════════════════
 * KEEP THIS FILE AND idiibi-private.pem SECRET.
 * Never share the private key or this tool with customers.
 *
 * Usage:
 *   node tools/generate-license.js \
 *     --hwid <machine-id> \
 *     --name "Customer Name" \
 *     --email "customer@example.com" \
 *     --plan pro \
 *     [--expires 2027-12-31]
 *
 * The output is a license string the customer pastes into the launcher.
 */

const crypto = require('crypto');
const fs     = require('fs');
const path   = require('path');

// ─── Parse args ──────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
function getArg(name) {
  const i = args.indexOf('--' + name);
  return i !== -1 ? args[i + 1] : null;
}

const hwid    = getArg('hwid');
const name    = getArg('name');
const email   = getArg('email')   || '';
const plan    = getArg('plan')    || 'pro';
const expires = getArg('expires') || null;

if (!hwid || !name) {
  console.error('\nUsage:');
  console.error('  node tools/generate-license.js \\');
  console.error('    --hwid <machine-id> \\');
  console.error('    --name "Customer Name" \\');
  console.error('    --email "customer@example.com" \\');
  console.error('    --plan pro \\');
  console.error('    [--expires 2027-12-31]\n');
  process.exit(1);
}

// ─── Load private key ─────────────────────────────────────────────────────────
const privateKeyPath = path.join(__dirname, '..', 'idiibi-private.pem');
if (!fs.existsSync(privateKeyPath)) {
  console.error(`\nPrivate key not found: ${privateKeyPath}`);
  console.error('The private key must be kept secret on idiibi machines only.\n');
  process.exit(1);
}
const privateKey = fs.readFileSync(privateKeyPath, 'utf8');

// ─── Build payload ────────────────────────────────────────────────────────────
const payload = {
  hwid,
  customerName:  name,
  customerEmail: email,
  plan,
  issuedAt:  new Date().toISOString(),
  expiresAt: expires ? new Date(expires + 'T23:59:59Z').toISOString() : null,
};

const payloadJson = JSON.stringify(payload);
const payloadB64  = Buffer.from(payloadJson).toString('base64url');

// ─── Sign with ECDSA P-256 ────────────────────────────────────────────────────
const sign = crypto.createSign('SHA256');
sign.update(payloadB64);
const signature = sign.sign(privateKey);
const sigB64    = signature.toString('base64url');

// ─── Compose license string ───────────────────────────────────────────────────
const licenseString = `${payloadB64}.${sigB64}`;

// ─── Output ───────────────────────────────────────────────────────────────────
console.log('\n══════════════════════════════════════════');
console.log(' idiibi FPA pro — License Key');
console.log('══════════════════════════════════════════');
console.log(`Customer : ${payload.customerName}`);
console.log(`Email    : ${payload.customerEmail}`);
console.log(`Plan     : ${payload.plan.toUpperCase()}`);
console.log(`Machine  : ${payload.hwid}`);
console.log(`Issued   : ${payload.issuedAt.slice(0, 10)}`);
console.log(`Expires  : ${payload.expiresAt ? payload.expiresAt.slice(0, 10) : 'Never (Lifetime)'}`);
console.log('──────────────────────────────────────────');
console.log('\nLICENSE KEY (send this to the customer):\n');
console.log(licenseString);
console.log('\n══════════════════════════════════════════\n');

// Also save to a file for easy copy
const outFile = path.join(
  __dirname,
  `license-${name.replace(/\s+/g, '_')}-${hwid.slice(0, 8)}.txt`,
);
fs.writeFileSync(outFile, licenseString, 'utf8');
console.log(`Saved to: ${outFile}\n`);

// ─── Log to issued-licenses.json ─────────────────────────────────────────────
const logFile = path.join(__dirname, 'issued-licenses.json');
const existing = fs.existsSync(logFile) ? JSON.parse(fs.readFileSync(logFile, 'utf8')) : [];
existing.push({ ...payload, generatedAt: new Date().toISOString() });
fs.writeFileSync(logFile, JSON.stringify(existing, null, 2), 'utf8');
console.log('License recorded in tools/issued-licenses.json\n');
