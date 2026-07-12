import { Injectable, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { AuditService } from './audit.service';

@Injectable()
export class FiscalLockService {
  private readonly logger = new Logger(FiscalLockService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async ensurePeriodOpen(
    companyId: bigint,
    fiscalYear: number,
    periodMonth?: number,
    override?: { userId: bigint; tenantId: bigint; reason: string },
  ): Promise<void> {
    const lockedCycles: string[] = [];

    // Check BudgetCycle for matching fiscal year
    const budgetCycles = await this.prisma.budgetCycle.findMany({
      where: { companyId, fiscalYear, status: 'locked' },
      select: { id: true, name: true },
    });
    if (budgetCycles.length > 0) {
      lockedCycles.push(...budgetCycles.map((c) => `Budget:${c.name}`));
    }

    // Check ForecastCycle for matching fiscal year
    const forecastCycles = await this.prisma.forecastCycle.findMany({
      where: { companyId, fiscalYear, status: 'locked' },
      select: { id: true, name: true },
    });
    if (forecastCycles.length > 0) {
      lockedCycles.push(...forecastCycles.map((c) => `Forecast:${c.name}`));
    }

    if (lockedCycles.length === 0) return;

    // If override is provided, allow with audit log
    if (override) {
      await this.auditService.log({
        tenantId: override.tenantId,
        userId: override.userId,
        entityType: 'FiscalPeriodLock',
        entityId: BigInt(fiscalYear),
        action: 'admin_override',
        newValues: {
          fiscalYear,
          periodMonth,
          reason: override.reason,
          lockedCycles,
        } as Record<string, unknown>,
      });
      this.logger.warn(
        `Admin override for locked period FY${fiscalYear}/M${periodMonth} by user ${override.userId}: ${override.reason}`,
      );
      return;
    }

    throw new ForbiddenException(
      `Fiscal period FY${fiscalYear}${periodMonth ? `/M${periodMonth}` : ''} is locked. ` +
      `Locked cycles: ${lockedCycles.join(', ')}. ` +
      `Contact an administrator to unlock or request an override.`,
    );
  }
}
