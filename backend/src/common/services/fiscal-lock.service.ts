import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { AuditService } from './audit.service';

export type LockAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'IMPORT'
  | 'SUBMIT'
  | 'APPROVE'
  | 'BULK_UPDATE'
  | 'COPY_MONTH'
  | 'COPY_CUSTOMER'
  | 'RECALCULATE';

export interface FiscalLockCheckParams {
  companyId: bigint;
  fiscalYear: number;
  periodMonth?: number;
  userRole: string;
  action: LockAction;
  override?: {
    userId: bigint;
    tenantId: bigint;
    reason: string;
    ipAddress?: string;
    userAgent?: string;
  };
}

@Injectable()
export class FiscalLockService {
  private readonly logger = new Logger(FiscalLockService.name);
  private readonly ADMIN_ROLE_NAMES = ['super admin', 'admin'];

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  private isAdminRole(roleName: string): boolean {
    return this.ADMIN_ROLE_NAMES.some((admin) =>
      roleName.toLowerCase().includes(admin),
    );
  }

  async ensurePeriodOpen(params: FiscalLockCheckParams): Promise<void> {
    const { companyId, fiscalYear, periodMonth, userRole, action, override } =
      params;

    // 1. Query canonical FiscalPeriodLock table
    const periodLocks = await this.prisma.fiscalPeriodLock.findMany({
      where: {
        companyId,
        fiscalYear,
        isLocked: true,
        ...(periodMonth != null ? { periodMonth } : {}),
      },
    });

    // 2. Also check legacy cycle locks for backward compatibility
    const lockedCycleNames: string[] = [];
    const budgetCycles = await this.prisma.budgetCycle.findMany({
      where: { companyId, fiscalYear, status: 'locked' },
      select: { name: true },
    });
    for (const c of budgetCycles) lockedCycleNames.push(`Budget:${c.name}`);

    const forecastCycles = await this.prisma.forecastCycle.findMany({
      where: { companyId, fiscalYear, status: 'locked' },
      select: { name: true },
    });
    for (const c of forecastCycles) lockedCycleNames.push(`Forecast:${c.name}`);

    const sourceNames: string[] = [];
    if (periodLocks.length > 0) sourceNames.push('FiscalPeriodLock');
    if (lockedCycleNames.length > 0) sourceNames.push('CycleStatus');

    if (sourceNames.length === 0) return;

    const isAdmin = this.isAdminRole(userRole);
    const hasValidOverride =
      override && override.reason && override.reason.trim().length > 0;

    if (isAdmin && hasValidOverride) {
      await this.auditService.log({
        tenantId: override!.tenantId,
        userId: override!.userId,
        entityType: 'FiscalPeriodLock',
        entityId: BigInt(fiscalYear),
        action: 'admin_override',
        oldValues: {
          fiscalYear,
          periodMonth,
          action,
          lockSources: sourceNames,
          lockedCycles: lockedCycleNames,
        },
        newValues: {
          reason: override!.reason,
        },
        ipAddress: override!.ipAddress,
        userAgent: override!.userAgent,
      });
      this.logger.warn(
        `Admin override for locked period FY${fiscalYear}${periodMonth ? `/M${periodMonth}` : ''} ` +
          `action=${action} by userId=${override!.userId}: ${override!.reason}`,
      );
      return;
    }

    const periodLabel = `FY${fiscalYear}${periodMonth ? `/M${periodMonth}` : ''}`;
    const lockDescriptions = [
      ...periodLocks.map(
        (l) => `FiscalPeriodLock${l.periodMonth ? `/M${l.periodMonth}` : ''}`,
      ),
      ...lockedCycleNames,
    ].join(', ');

    throw new HttpException(
      {
        success: false,
        code: 'FISCAL_PERIOD_LOCKED',
        message: `Fiscal period ${periodLabel} is locked.`,
        details: {
          fiscalYear,
          periodMonth,
          action,
          lockSources: sourceNames,
          lockedCycles: lockDescriptions,
          isAdmin,
          ...(isAdmin && !hasValidOverride
            ? { requiresOverride: true, overrideReasonRequired: true }
            : {}),
        },
      },
      HttpStatus.LOCKED,
    );
  }
}
