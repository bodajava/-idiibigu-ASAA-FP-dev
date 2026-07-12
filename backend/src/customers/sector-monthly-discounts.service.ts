import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { FiscalLockService } from '../common/services/fiscal-lock.service';
import { CreateSectorMonthlyDiscountDto, UpdateSectorMonthlyDiscountDto } from './dto/create-sector-monthly-discount.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class SectorMonthlyDiscountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fiscalLockService: FiscalLockService,
  ) {}

  private async ensureCompanyBelongsToTenant(
    companyId: bigint,
    tenantId: bigint,
  ) {
    const company = await this.prisma.company.findFirst({
      where: { id: companyId, tenantId },
    });
    if (!company) {
      throw new NotFoundException(`Company not found under this tenant`);
    }
  }

  async create(
    dto: CreateSectorMonthlyDiscountDto,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
    userRole: string = '',
    overrideReason?: string,
  ) {
    await this.ensureCompanyBelongsToTenant(companyId, tenantId);
    await this.fiscalLockService.ensurePeriodOpen({
      companyId, fiscalYear: dto.fiscalYear, periodMonth: dto.periodMonth, userRole, action: 'CREATE',
      ...(overrideReason ? { override: { userId, tenantId, reason: overrideReason } } : {}),
    });

    let sectorId: bigint;
    try {
      sectorId = BigInt(dto.sectorId);
    } catch {
      throw new BadRequestException('Sector ID must be a valid numeric ID');
    }
    const sector = await this.prisma.customerSector.findFirst({
      where: { id: sectorId, companyId, deletedAt: null },
    });
    if (!sector) {
      throw new BadRequestException('Sector not found in this company');
    }

    // Check if discount record already exists for sector/year/month
    const existing = await this.prisma.sectorMonthlyDiscount.findFirst({
      where: {
        companyId,
        sectorId,
        fiscalYear: dto.fiscalYear,
        periodMonth: dto.periodMonth,
        deletedAt: null,
      },
    });

    if (existing) {
      throw new BadRequestException(
        `A discount configuration already exists for this sector in month ${dto.periodMonth} of fiscal year ${dto.fiscalYear}`,
      );
    }

    const discount = await this.prisma.sectorMonthlyDiscount.create({
      data: {
        companyId,
        sectorId,
        fiscalYear: dto.fiscalYear,
        periodMonth: dto.periodMonth,
        discountPct: dto.discountPct ?? 0,
        fixedDiscountAmount: dto.fixedDiscountAmount ?? 0,
        notes: dto.notes ?? null,
        status: dto.status ?? 'draft',
      },
    });

    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'SectorMonthlyDiscount',
        entityId: discount.id,
        action: 'create',
        newValues: JSON.stringify(discount),
      },
    });

    return discount;
  }

  async findAll(
    companyId: bigint,
    tenantId: bigint,
    paginationDto: PaginationDto,
  ) {
    await this.ensureCompanyBelongsToTenant(companyId, tenantId);

    const page = paginationDto.page ?? 1;
    const limit = paginationDto.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.SectorMonthlyDiscountWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (paginationDto.search) {
      where.sector = {
        name: { contains: paginationDto.search },
      };
    }

    const [total, data] = await Promise.all([
      this.prisma.sectorMonthlyDiscount.count({ where }),
      this.prisma.sectorMonthlyDiscount.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ fiscalYear: 'desc' }, { periodMonth: 'desc' }],
        include: {
          sector: {
            select: { id: true, name: true, code: true },
          },
        },
      }),
    ]);

    return {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data,
    };
  }

  async findOne(id: bigint, companyId: bigint, tenantId: bigint) {
    await this.ensureCompanyBelongsToTenant(companyId, tenantId);

    const discount = await this.prisma.sectorMonthlyDiscount.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        sector: {
          select: { id: true, name: true, code: true },
        },
      },
    });

    if (!discount) {
      throw new NotFoundException(
        `Sector monthly discount with ID ${id} not found under this company`,
      );
    }

    return discount;
  }

  async update(
    id: bigint,
    dto: UpdateSectorMonthlyDiscountDto,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
    userRole: string = '',
    overrideReason?: string,
  ) {
    const oldDiscount = await this.findOne(id, companyId, tenantId);
    await this.fiscalLockService.ensurePeriodOpen({
      companyId, fiscalYear: oldDiscount.fiscalYear, periodMonth: oldDiscount.periodMonth, userRole, action: 'UPDATE',
      ...(overrideReason ? { override: { userId, tenantId, reason: overrideReason } } : {}),
    });

    if (oldDiscount.version !== dto.version) {
      throw new ConflictException(
        `Sector monthly discount was modified by another user. Please refresh and try again.`,
      );
    }

    const updatedDiscount = await this.prisma.sectorMonthlyDiscount.update({
      where: { id },
      data: {
        discountPct: dto.discountPct,
        fixedDiscountAmount: dto.fixedDiscountAmount,
        notes: dto.notes,
        status: dto.status,
        version: { increment: 1 },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'SectorMonthlyDiscount',
        entityId: id,
        action: 'update',
        oldValues: JSON.stringify(oldDiscount),
        newValues: JSON.stringify(updatedDiscount),
      },
    });

    return updatedDiscount;
  }

  async remove(
    id: bigint,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
    userRole: string = '',
    overrideReason?: string,
  ) {
    const discount = await this.findOne(id, companyId, tenantId);
    await this.fiscalLockService.ensurePeriodOpen({
      companyId, fiscalYear: discount.fiscalYear, periodMonth: discount.periodMonth, userRole, action: 'DELETE',
      ...(overrideReason ? { override: { userId, tenantId, reason: overrideReason } } : {}),
    });

    const deletedDiscount = await this.prisma.sectorMonthlyDiscount.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'SectorMonthlyDiscount',
        entityId: id,
        action: 'delete',
        oldValues: JSON.stringify(deletedDiscount),
      },
    });

    return deletedDiscount;
  }
}
