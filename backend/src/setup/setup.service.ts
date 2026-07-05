import {
  ForbiddenException,
  Injectable,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { TenantStatus, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { InitializeSetupDto } from './setup.dto';

/**
 * First-run setup wizard backend.
 *
 * On a brand-new installation the database schema exists (imported by the
 * launcher) but contains no tenant/company/user. The web app detects this via
 * GET /setup/status and walks the user through POST /setup/initialize, which
 * creates their own tenant, company and admin account — no demo seed needed.
 *
 * /setup/initialize is unauthenticated by necessity but hard-guarded: it
 * refuses to run once any user exists.
 */
@Injectable()
export class SetupService {
  private readonly logger = new Logger(SetupService.name);

  constructor(private readonly prisma: PrismaService) {}

  async status() {
    try {
      const [users, tenants, companies] = await Promise.all([
        this.prisma.user.count(),
        this.prisma.tenant.count(),
        this.prisma.company.count(),
      ]);
      return {
        dbOk: true,
        initialized: users > 0,
        users,
        tenants,
        companies,
      };
    } catch (e) {
      // Tables missing / DB unreachable — the launcher must (re)initialize it
      this.logger.warn(`Setup status check failed: ${(e as Error).message}`);
      return {
        dbOk: false,
        initialized: false,
        users: 0,
        tenants: 0,
        companies: 0,
        message:
          'Database schema is not ready. Open the idiibi FPA Launcher and run the component check (Settings → Run Check).',
      };
    }
  }

  async initialize(dto: InitializeSetupDto) {
    // Hard guard: only allowed on an empty system
    let existingUsers: number;
    try {
      existingUsers = await this.prisma.user.count();
    } catch {
      throw new BadRequestException(
        'Database schema is not ready. Start the system from the idiibi FPA Launcher first.',
      );
    }
    if (existingUsers > 0) {
      throw new ForbiddenException(
        'System is already initialized. Please sign in instead.',
      );
    }

    const slugBase = dto.companyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'org';
    const slug = `${slugBase}-${Date.now().toString(36).slice(-4)}`;

    const passwordHash = await bcrypt.hash(dto.adminPassword, 10);

    const result = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: dto.companyName,
          slug,
          status: TenantStatus.active,
        },
      });

      const role = await tx.role.create({
        data: {
          tenantId: tenant.id,
          name: 'Super Admin',
          permissions: JSON.stringify({ all: true }),
        },
      });

      const company = await tx.company.create({
        data: {
          tenantId: tenant.id,
          name: dto.companyName,
          legalName: dto.legalName || dto.companyName,
          currencyCode: dto.currency || 'EGP',
          fiscalYearStartMonth: dto.fiscalYearStartMonth || 1,
          taxNumber: dto.taxNumber || null,
        },
      });

      const user = await tx.user.create({
        data: {
          tenantId: tenant.id,
          roleId: role.id,
          name: dto.adminName,
          email: dto.adminEmail.toLowerCase().trim(),
          passwordHash,
          status: UserStatus.active,
        },
      });

      return { tenant, company, user };
    });

    // Optional: store country in org_settings (best-effort)
    if (dto.country) {
      try {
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
        await this.prisma.$executeRawUnsafe(
          `INSERT INTO org_settings (company_id, location_json) VALUES (?, ?)
           ON DUPLICATE KEY UPDATE location_json = VALUES(location_json)`,
          result.company.id,
          JSON.stringify({ country: dto.country }),
        );
      } catch {
        /* non-fatal */
      }
    }

    this.logger.log(
      `First-run setup completed: tenant=${result.tenant.id} company=${result.company.id} admin=${result.user.email}`,
    );

    return {
      success: true,
      tenantId: result.tenant.id.toString(),
      companyId: result.company.id.toString(),
      email: result.user.email,
    };
  }
}
