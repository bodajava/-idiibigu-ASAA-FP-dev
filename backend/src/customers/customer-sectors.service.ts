import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { CreateCustomerSectorDto, UpdateCustomerSectorDto } from './dto/create-customer-sector.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class CustomerSectorsService {
  constructor(private readonly prisma: PrismaService) {}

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
    dto: CreateCustomerSectorDto,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
  ) {
    await this.ensureCompanyBelongsToTenant(companyId, tenantId);

    // Check unique code in company
    const codeExists = await this.prisma.customerSector.findFirst({
      where: { companyId, code: dto.code, deletedAt: null },
    });
    if (codeExists) {
      throw new BadRequestException(
        `Sector code "${dto.code}" already exists in this company`,
      );
    }

    const sector = await this.prisma.customerSector.create({
      data: {
        companyId,
        code: dto.code,
        name: dto.name,
        description: dto.description ?? null,
        isActive: dto.isActive ?? true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'CustomerSector',
        entityId: sector.id,
        action: 'create',
        newValues: JSON.stringify(sector),
      },
    });

    return sector;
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

    const where: Prisma.CustomerSectorWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (paginationDto.search) {
      where.OR = [
        { name: { contains: paginationDto.search } },
        { code: { contains: paginationDto.search } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.customerSector.count({ where }),
      this.prisma.customerSector.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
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

    const sector = await this.prisma.customerSector.findFirst({
      where: { id, companyId, deletedAt: null },
    });

    if (!sector) {
      throw new NotFoundException(
        `Customer sector with ID ${id} not found under this company`,
      );
    }

    return sector;
  }

  async update(
    id: bigint,
    dto: UpdateCustomerSectorDto,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
  ) {
    const oldSector = await this.findOne(id, companyId, tenantId);

    if (oldSector.version !== dto.version) {
      throw new ConflictException(
        `Customer sector was modified by another user. Please refresh and try again.`,
      );
    }

    if (dto.code && dto.code !== oldSector.code) {
      const codeExists = await this.prisma.customerSector.findFirst({
        where: { companyId, code: dto.code, deletedAt: null },
      });
      if (codeExists) {
        throw new BadRequestException(
          `Sector code "${dto.code}" already exists in this company`,
        );
      }
    }

    const updatedSector = await this.prisma.customerSector.update({
      where: { id },
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description,
        isActive: dto.isActive,
        version: { increment: 1 },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'CustomerSector',
        entityId: id,
        action: 'update',
        oldValues: JSON.stringify(oldSector),
        newValues: JSON.stringify(updatedSector),
      },
    });

    return updatedSector;
  }

  async remove(
    id: bigint,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
  ) {
    await this.findOne(id, companyId, tenantId);

    // Check if there are active customers in this sector
    const customersCount = await this.prisma.customer.count({
      where: { sectorId: id, deletedAt: null },
    });
    if (customersCount > 0) {
      throw new BadRequestException(
        `Cannot delete sector because it is assigned to ${customersCount} active customer(s)`,
      );
    }

    const deletedSector = await this.prisma.$transaction(async (tx) => {
      const deleted = await tx.customerSector.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      // Cascade soft-delete to sector discounts
      await tx.sectorMonthlyDiscount.updateMany({
        where: { sectorId: id, deletedAt: null },
        data: { deletedAt: new Date() },
      });

      return deleted;
    });

    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'CustomerSector',
        entityId: id,
        action: 'delete',
        oldValues: JSON.stringify(deletedSector),
      },
    });

    return deletedSector;
  }
}
