import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as crypto from 'crypto';

function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

@Injectable()
export class LicenseService {
  constructor(private readonly prisma: PrismaService) {}

  /** Generate a new license key (admin use) */
  async createLicense(dto: {
    customerName: string;
    customerEmail: string;
    plan: string;
    maxActivations?: number;
    expiresAt?: Date | null;
    notes?: string;
  }) {
    const key = this.generateKey();
    return this.prisma.$queryRawUnsafe<any[]>(
      `INSERT INTO license_keys
         (id, \`key\`, customer_name, customer_email, plan, max_activations, expires_at, notes, created_at)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, NOW())`,
      key,
      dto.customerName,
      dto.customerEmail,
      dto.plan || 'pro',
      dto.maxActivations ?? 1,
      dto.expiresAt ?? null,
      dto.notes ?? null,
    ).then(() => ({ key }));
  }

  /** Activate a license on a machine */
  async activate(key: string, hwid: string) {
    const rows = await this.prisma.$queryRawUnsafe<any[]>(
      `SELECT * FROM license_keys WHERE \`key\` = ? LIMIT 1`, key,
    );
    if (!rows.length) throw new NotFoundException('Invalid license key');
    const lic = rows[0];

    if (lic.revoked) throw new ForbiddenException('License has been revoked');
    if (lic.expires_at && new Date(lic.expires_at) < new Date())
      throw new ForbiddenException('License has expired');

    // Check if already activated on this hwid
    const existing = await this.prisma.$queryRawUnsafe<any[]>(
      `SELECT * FROM license_activations WHERE license_key = ? AND hwid = ? LIMIT 1`, key, hwid,
    );
    if (existing.length) {
      // Already activated on this machine — refresh token
      const token = generateToken();
      await this.prisma.$queryRawUnsafe(
        `UPDATE license_activations SET token = ?, last_seen = NOW() WHERE license_key = ? AND hwid = ?`,
        token, key, hwid,
      );
      return this.buildResponse(lic, hwid, token);
    }

    // Check activation count
    const countRows = await this.prisma.$queryRawUnsafe<any[]>(
      `SELECT COUNT(*) as cnt FROM license_activations WHERE license_key = ?`, key,
    );
    const count = Number((countRows[0] as any).cnt);
    if (count >= Number(lic.max_activations))
      throw new ForbiddenException(`License already activated on ${lic.max_activations} device(s)`);

    const token = generateToken();
    await this.prisma.$queryRawUnsafe(
      `INSERT INTO license_activations (id, license_key, hwid, token, activated_at, last_seen)
       VALUES (UUID(), ?, ?, ?, NOW(), NOW())`,
      key, hwid, token,
    );
    return this.buildResponse(lic, hwid, token);
  }

  /** Verify a license token */
  async verify(key: string, hwid: string, token: string) {
    const rows = await this.prisma.$queryRawUnsafe<any[]>(
      `SELECT lk.*, la.token, la.hwid as act_hwid
       FROM license_keys lk
       JOIN license_activations la ON la.license_key = lk.\`key\`
       WHERE lk.\`key\` = ? AND la.hwid = ? AND la.token = ? LIMIT 1`,
      key, hwid, token,
    );
    if (!rows.length) throw new ForbiddenException('Invalid license or token');
    const row = rows[0];
    if (row.revoked) throw new ForbiddenException('License revoked');
    if (row.expires_at && new Date(row.expires_at) < new Date())
      throw new ForbiddenException('License expired');

    // Update last_seen
    await this.prisma.$queryRawUnsafe(
      `UPDATE license_activations SET last_seen = NOW() WHERE license_key = ? AND hwid = ?`,
      key, hwid,
    );
    return this.buildResponse(row, hwid, token);
  }

  /** Deactivate a license from a machine */
  async deactivate(key: string, hwid: string) {
    await this.prisma.$queryRawUnsafe(
      `DELETE FROM license_activations WHERE license_key = ? AND hwid = ?`, key, hwid,
    );
    return { success: true };
  }

  /** List all licenses (admin) */
  async listLicenses() {
    return this.prisma.$queryRawUnsafe<any[]>(
      `SELECT lk.*, COUNT(la.id) as activations
       FROM license_keys lk
       LEFT JOIN license_activations la ON la.license_key = lk.\`key\`
       GROUP BY lk.id
       ORDER BY lk.created_at DESC`,
    );
  }

  /** Revoke a license (admin) */
  async revokeLicense(key: string) {
    await this.prisma.$queryRawUnsafe(
      `UPDATE license_keys SET revoked = 1 WHERE \`key\` = ?`, key,
    );
    return { success: true };
  }

  private buildResponse(lic: any, hwid: string, token: string) {
    return {
      key: lic.key,
      customerName: lic.customer_name,
      customerEmail: lic.customer_email,
      plan: lic.plan,
      activatedAt: new Date().toISOString(),
      expiresAt: lic.expires_at ? new Date(lic.expires_at).toISOString() : null,
      hwid,
      token,
    };
  }

  private generateKey(): string {
    const part = () => crypto.randomBytes(2).toString('hex').toUpperCase();
    return `${part()}${part()}-${part()}${part()}-${part()}${part()}-${part()}${part()}`;
  }
}
