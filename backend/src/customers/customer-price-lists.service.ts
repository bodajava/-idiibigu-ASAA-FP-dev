import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { FiscalLockService } from '../common/services/fiscal-lock.service';
import { CreateCustomerPriceListDto, UpdateCustomerPriceListDto } from './dto/create-customer-price-list.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class CustomerPriceListsService {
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
    dto: CreateCustomerPriceListDto,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
    userRole: string = '',
    overrideReason?: string,
  ) {
    await this.ensureCompanyBelongsToTenant(companyId, tenantId);
    await this.fiscalLockService.ensurePeriodOpen({
      companyId, fiscalYear: dto.fiscalYear, userRole, action: 'CREATE',
      ...(overrideReason ? { override: { userId, tenantId, reason: overrideReason } } : {}),
    });

    let customerId: bigint;
    try {
      customerId = BigInt(dto.customerId);
    } catch {
      throw new BadRequestException('Customer ID must be a valid numeric ID');
    }
    const customer = await this.prisma.customer.findFirst({
      where: { id: customerId, companyId, deletedAt: null },
    });
    if (!customer) {
      throw new BadRequestException('Customer not found in this company');
    }

    // Validate products belong to company if lines are specified
    if (dto.lines && dto.lines.length > 0) {
      let productIds: bigint[];
      try {
        productIds = dto.lines.map((l) => BigInt(l.productId));
      } catch {
        throw new BadRequestException('Product IDs must be valid numeric IDs');
      }
      const productsCount = await this.prisma.product.count({
        where: { id: { in: productIds }, companyId, deletedAt: null },
      });
      if (productsCount !== productIds.length) {
        throw new BadRequestException('One or more products do not belong to this company');
      }
    }

    // Run transaction
    const priceList = await this.prisma.$transaction(async (tx) => {
      // Deactivate existing active price lists for this customer/fiscalYear
      await tx.customerPriceList.updateMany({
        where: { customerId, fiscalYear: dto.fiscalYear, companyId, isActive: true },
        data: { isActive: false },
      });

      // Get count of existing versions to compute next version tag
      const existingCount = await tx.customerPriceList.count({
        where: { customerId, fiscalYear: dto.fiscalYear, companyId },
      });
      const versionTag = `v${existingCount + 1}`;

      // Create header
      const created = await tx.customerPriceList.create({
        data: {
          companyId,
          name: dto.name,
          customerId,
          fiscalYear: dto.fiscalYear,
          currencyCode: dto.currencyCode ?? 'USD',
          notes: dto.notes ?? null,
          createdBy: userId,
          isActive: true,
          status: 'draft',
          version: versionTag,
        },
      });

      // Insert lines
      if (dto.lines && dto.lines.length > 0) {
        for (const line of dto.lines) {
          const productId = BigInt(line.productId);
          const lineCreated = await tx.customerPriceListLine.create({
            data: {
              priceListId: created.id,
              productId,
            },
          });

          if (line.monthlyPrices && line.monthlyPrices.length > 0) {
            await tx.customerMonthlyPrice.createMany({
              data: line.monthlyPrices.map((mp) => ({
                priceListLineId: lineCreated.id,
                periodMonth: mp.periodMonth,
                unitPrice: mp.unitPrice,
                notes: mp.notes ?? null,
              })),
            });
          }
        }
      }

      return created;
    });

    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'CustomerPriceList',
        entityId: priceList.id,
        action: 'create',
        newValues: JSON.stringify(priceList),
      },
    });

    return this.findOne(priceList.id, companyId, tenantId);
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

    const where: Prisma.CustomerPriceListWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (paginationDto.search) {
      where.OR = [
        { name: { contains: paginationDto.search } },
        { customer: { name: { contains: paginationDto.search } } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.customerPriceList.count({ where }),
      this.prisma.customerPriceList.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: {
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

    const priceList = await this.prisma.customerPriceList.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        customer: {
          select: { id: true, name: true, code: true },
        },
        lines: {
          include: {
            product: {
              select: { id: true, name: true, sku: true },
            },
            monthlyPrices: {
              orderBy: { periodMonth: 'asc' },
            },
          },
        },
      },
    });

    if (!priceList) {
      throw new NotFoundException(
        `Customer price list with ID ${id} not found under this company`,
      );
    }

    return priceList;
  }

  async update(
    id: bigint,
    dto: UpdateCustomerPriceListDto,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
    userRole: string = '',
    overrideReason?: string,
  ) {
    const oldPriceList = await this.findOne(id, companyId, tenantId);
    await this.fiscalLockService.ensurePeriodOpen({
      companyId, fiscalYear: oldPriceList.fiscalYear, userRole, action: 'UPDATE',
      ...(overrideReason ? { override: { userId, tenantId, reason: overrideReason } } : {}),
    });

    if (oldPriceList.version !== dto.version) {
      throw new ConflictException(
        `Customer price list was modified by another user. Please refresh and try again.`,
      );
    }

    const nextVersion = `v${(parseInt(dto.version.replace('v', ''), 10) || 0) + 1}`;

    const updated = await this.prisma.$transaction(async (tx) => {
      // Update header
      const headerUpdated = await tx.customerPriceList.update({
        where: { id },
        data: {
          name: dto.name,
          notes: dto.notes,
          status: dto.status,
          version: nextVersion,
        },
      });

      // Update lines if provided
      if (dto.lines !== undefined) {
        // Validate products belong to company
        let productIds: bigint[];
        try {
          productIds = dto.lines.map((l) => BigInt(l.productId));
        } catch {
          throw new BadRequestException('Product IDs must be valid numeric IDs');
        }
        const productsCount = await tx.product.count({
          where: { id: { in: productIds }, companyId, deletedAt: null },
        });
        if (productsCount !== productIds.length) {
          throw new BadRequestException('One or more products do not belong to this company');
        }

        // Delete existing lines (cascades to monthly prices)
        await tx.customerPriceListLine.deleteMany({
          where: { priceListId: id },
        });

        // Insert new lines
        for (const line of dto.lines) {
          const productId = BigInt(line.productId);
          const lineCreated = await tx.customerPriceListLine.create({
            data: {
              priceListId: id,
              productId,
            },
          });

          if (line.monthlyPrices && line.monthlyPrices.length > 0) {
            await tx.customerMonthlyPrice.createMany({
              data: line.monthlyPrices.map((mp) => ({
                priceListLineId: lineCreated.id,
                periodMonth: mp.periodMonth,
                unitPrice: mp.unitPrice,
                notes: mp.notes ?? null,
              })),
            });
          }
        }
      }

      return headerUpdated;
    });

    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'CustomerPriceList',
        entityId: id,
        action: 'update',
        oldValues: JSON.stringify(oldPriceList),
        newValues: JSON.stringify(updated),
      },
    });

    return this.findOne(id, companyId, tenantId);
  }

  async remove(
    id: bigint,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
    userRole: string = '',
    overrideReason?: string,
  ) {
    const priceList = await this.findOne(id, companyId, tenantId);
    await this.fiscalLockService.ensurePeriodOpen({
      companyId, fiscalYear: priceList.fiscalYear, userRole, action: 'DELETE',
      ...(overrideReason ? { override: { userId, tenantId, reason: overrideReason } } : {}),
    });

    const deleted = await this.prisma.customerPriceList.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });

    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'CustomerPriceList',
        entityId: id,
        action: 'delete',
        oldValues: JSON.stringify(deleted),
      },
    });

    return deleted;
  }
}
