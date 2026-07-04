import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

/**
 * Extended organization settings stored as JSON per company:
 *  - location: address / city / country / branch info
 *  - tax:      tax registration data (رقم التسجيل الضريبي وغيره)
 *  - einvoice: e-invoicing configuration + invoice type definitions
 *              (Egyptian ETA compatible, extensible to other countries)
 *
 * Uses CREATE TABLE IF NOT EXISTS (same pattern as ai_settings) so it works
 * on existing installations without a Prisma migration.
 */

export interface OrgSettingsPayload {
  location?: Record<string, unknown>;
  tax?: Record<string, unknown>;
  einvoice?: Record<string, unknown>;
}

const DEFAULT_EINVOICE = {
  enabled: false,
  country: 'EG',
  environment: 'sandbox', // sandbox | production
  etaClientId: '',
  etaClientSecret: '',
  activityCode: '',
  branchCode: '0',
  invoiceTypes: [
    { code: 'I', name: 'فاتورة (Invoice)', country: 'EG', enabled: true },
    { code: 'C', name: 'إشعار دائن (Credit Note)', country: 'EG', enabled: true },
    { code: 'D', name: 'إشعار مدين (Debit Note)', country: 'EG', enabled: true },
    { code: 'R', name: 'إيصال (Receipt)', country: 'EG', enabled: false },
  ],
};

@Injectable()
export class OrgSettingsService {
  private readonly logger = new Logger(OrgSettingsService.name);

  constructor(private readonly prisma: PrismaService) {}

  private async ensureTable(): Promise<void> {
    await this.prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS org_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        company_id BIGINT NOT NULL,
        location_json LONGTEXT NULL,
        tax_json LONGTEXT NULL,
        einvoice_json LONGTEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uk_org_company (company_id)
      )
    `);
  }

  async getSettings(companyId: bigint) {
    try {
      await this.ensureTable();
      const rows = await this.prisma.$queryRawUnsafe<
        { location_json: string | null; tax_json: string | null; einvoice_json: string | null }[]
      >(
        `SELECT location_json, tax_json, einvoice_json FROM org_settings WHERE company_id = ? LIMIT 1`,
        companyId,
      );
      const parse = (s: string | null) => {
        if (!s) return {};
        try { return JSON.parse(s) as Record<string, unknown>; } catch { return {}; }
      };
      const row = rows[0];
      const einvoice = row ? parse(row.einvoice_json) : {};
      return {
        location: row ? parse(row.location_json) : {},
        tax: row ? parse(row.tax_json) : {},
        einvoice: Object.keys(einvoice).length ? einvoice : DEFAULT_EINVOICE,
      };
    } catch (e) {
      this.logger.warn(`getSettings failed: ${(e as Error).message}`);
      return { location: {}, tax: {}, einvoice: DEFAULT_EINVOICE };
    }
  }

  async updateSettings(companyId: bigint, dto: OrgSettingsPayload) {
    await this.ensureTable();
    const current = await this.getSettings(companyId);
    const next = {
      location: dto.location ?? current.location,
      tax: dto.tax ?? current.tax,
      einvoice: dto.einvoice ?? current.einvoice,
    };
    await this.prisma.$executeRawUnsafe(
      `INSERT INTO org_settings (company_id, location_json, tax_json, einvoice_json)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         location_json = VALUES(location_json),
         tax_json = VALUES(tax_json),
         einvoice_json = VALUES(einvoice_json),
         updated_at = CURRENT_TIMESTAMP`,
      companyId,
      JSON.stringify(next.location),
      JSON.stringify(next.tax),
      JSON.stringify(next.einvoice),
    );
    this.logger.log(`Org settings updated for company ${companyId.toString()}`);
    return next;
  }
}
