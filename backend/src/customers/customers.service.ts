import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class CustomersService {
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
    createCustomerDto: CreateCustomerDto,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
  ) {
    await this.ensureCompanyBelongsToTenant(companyId, tenantId);

    // Check unique customer code in this company
    const codeExists = await this.prisma.customer.findFirst({
      where: { companyId, code: createCustomerDto.code, deletedAt: null },
    });
    if (codeExists) {
      throw new BadRequestException(
        `Customer code "${createCustomerDto.code}" already exists in this company`,
      );
    }

    // Validate sector belongs to same company
    if (createCustomerDto.sectorId) {
      let sectorId: bigint;
      try {
        sectorId = BigInt(createCustomerDto.sectorId);
      } catch {
        throw new BadRequestException('Sector ID must be a valid numeric ID');
      }
      const sector = await this.prisma.customerSector.findFirst({
        where: { id: sectorId, companyId, deletedAt: null },
      });
      if (!sector) {
        throw new BadRequestException('Sector must belong to the same company');
      }
    }

    const customer = await this.prisma.customer.create({
      data: {
        companyId,
        code: createCustomerDto.code,
        name: createCustomerDto.name,
        customerType: createCustomerDto.customerType ?? 'retail',
        region: createCustomerDto.region ?? null,
        phone: createCustomerDto.phone ?? null,
        email: createCustomerDto.email ?? null,
        creditLimit: createCustomerDto.creditLimit ?? 0,
        paymentTerms: createCustomerDto.paymentTerms ?? 30,
        sectorId: createCustomerDto.sectorId
          ? BigInt(createCustomerDto.sectorId)
          : null,
        customerNumber: createCustomerDto.customerNumber ?? null,
        isActive: createCustomerDto.isActive ?? true,
      },
    });

    // Write audit log
    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'Customer',
        entityId: customer.id,
        action: 'create',
        newValues: JSON.stringify(customer),
      },
    });

    return customer;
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

    const where: Prisma.CustomerWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (paginationDto.search) {
      where.OR = [
        { name: { contains: paginationDto.search } },
        { code: { contains: paginationDto.search } },
        { email: { contains: paginationDto.search } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.customer.count({ where }),
      this.prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          sector: {
            select: {
              id: true,
              name: true,
              code: true,
            },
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

    const customer = await this.prisma.customer.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        sector: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    if (!customer) {
      throw new NotFoundException(
        `Customer with ID ${id} not found under this company`,
      );
    }

    return customer;
  }

  async update(
    id: bigint,
    updateCustomerDto: UpdateCustomerDto,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
  ) {
    const oldCustomer = await this.findOne(id, companyId, tenantId);

    if (oldCustomer.version !== updateCustomerDto.version) {
      throw new ConflictException(
        `Customer was modified by another user. Please refresh and try again.`,
      );
    }

    // Check unique customer code if updated
    if (updateCustomerDto.code && updateCustomerDto.code !== oldCustomer.code) {
      const codeExists = await this.prisma.customer.findFirst({
        where: { companyId, code: updateCustomerDto.code, deletedAt: null },
      });
      if (codeExists) {
        throw new BadRequestException(
          `Customer code "${updateCustomerDto.code}" already exists in this company`,
        );
      }
    }

    // Validate sector belongs to same company if updated
    if (updateCustomerDto.sectorId) {
      let sectorId: bigint;
      try {
        sectorId = BigInt(updateCustomerDto.sectorId);
      } catch {
        throw new BadRequestException('Sector ID must be a valid numeric ID');
      }
      const sector = await this.prisma.customerSector.findFirst({
        where: { id: sectorId, companyId, deletedAt: null },
      });
      if (!sector) {
        throw new BadRequestException('Sector must belong to the same company');
      }
    }

    const updatedCustomer = await this.prisma.customer.update({
      where: { id },
      data: {
        code: updateCustomerDto.code,
        name: updateCustomerDto.name,
        customerType: updateCustomerDto.customerType,
        region: updateCustomerDto.region,
        phone: updateCustomerDto.phone,
        email: updateCustomerDto.email,
        creditLimit: updateCustomerDto.creditLimit,
        paymentTerms: updateCustomerDto.paymentTerms,
        sectorId: updateCustomerDto.sectorId !== undefined
          ? (updateCustomerDto.sectorId ? BigInt(updateCustomerDto.sectorId) : null)
          : undefined,
        customerNumber: updateCustomerDto.customerNumber,
        isActive: updateCustomerDto.isActive,
        version: { increment: 1 },
      },
    });

    // Write audit log
    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'Customer',
        entityId: id,
        action: 'update',
        oldValues: JSON.stringify(oldCustomer),
        newValues: JSON.stringify(updatedCustomer),
      },
    });

    return updatedCustomer;
  }

  async remove(
    id: bigint,
    companyId: bigint,
    tenantId: bigint,
    userId: bigint,
  ) {
    await this.findOne(id, companyId, tenantId);

    const deletedCustomer = await this.prisma.$transaction(async (tx) => {
      const deleted = await tx.customer.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      // Cascade soft-delete to discounts
      await tx.customerMonthlyDiscount.updateMany({
        where: { customerId: id, deletedAt: null },
        data: { deletedAt: new Date() },
      });

      // Cascade soft-delete to price lists
      await tx.customerPriceList.updateMany({
        where: { customerId: id, deletedAt: null },
        data: { deletedAt: new Date() },
      });

      return deleted;
    });

    // Write audit log
    await this.prisma.auditLog.create({
      data: {
        tenantId,
        userId,
        entityType: 'Customer',
        entityId: id,
        action: 'delete',
        oldValues: JSON.stringify(deletedCustomer),
      },
    });

    return deletedCustomer;
  }

  async resolvePriceAndDiscount(
    customerId: bigint,
    productId: bigint,
    year: number,
    month: number,
    companyId: bigint,
  ): Promise<{ unitPrice: number | null; discountPct: number }> {
    console.log('RESOLVE_PRICE_AND_DISCOUNT INPUTS:', { customerId: customerId?.toString(), productId: productId?.toString(), year, month, companyId: companyId?.toString() });
    const customer = await this.prisma.customer.findFirst({
      where: { id: customerId, companyId, deletedAt: null },
    });
    console.log('RESOLVE_PRICE_AND_DISCOUNT CUSTOMER:', customer ? { id: customer.id.toString(), code: customer.code, isActive: customer.isActive, companyId: customer.companyId.toString() } : null);
    if (!customer || !customer.isActive) {
      return { unitPrice: null, discountPct: 0 };
    }

    const product = await this.prisma.product.findFirst({
      where: { id: productId, companyId, deletedAt: null },
    });
    console.log('RESOLVE_PRICE_AND_DISCOUNT PRODUCT:', product ? { id: product.id.toString(), sku: product.sku, isActive: product.isActive } : null);
    if (!product || !product.isActive) {
      return { unitPrice: null, discountPct: 0 };
    }

    // 1. Unit Price Resolution
    const priceList = await this.prisma.customerPriceList.findFirst({
      where: {
        customerId,
        companyId,
        fiscalYear: year,
        isActive: true,
        deletedAt: null,
      },
      include: {
        lines: {
          where: { productId },
          include: {
            monthlyPrices: {
              where: { periodMonth: month },
            },
          },
        },
      },
    });

    console.log('RESOLVE_PRICE_AND_DISCOUNT PRICELIST FOUND:', priceList ? {
      id: priceList.id.toString(),
      name: priceList.name,
      isActive: priceList.isActive,
      linesCount: priceList.lines.length,
      lines: priceList.lines.map(l => ({
        id: l.id.toString(),
        productId: l.productId.toString(),
        monthlyPricesCount: l.monthlyPrices.length,
        monthlyPrices: l.monthlyPrices.map(p => ({
          month: p.periodMonth,
          price: p.unitPrice?.toString()
        }))
      }))
    } : null);

    let unitPrice: number | null = null;
    if (priceList && priceList.lines.length > 0) {
      const line = priceList.lines[0];
      if (line.monthlyPrices.length > 0) {
        unitPrice = Number(line.monthlyPrices[0].unitPrice);
      }
    }
    console.log('RESOLVE_PRICE_AND_DISCOUNT RESOLVED UNITPRICE:', unitPrice);

    // If unitPrice is negative or invalid, treat as null
    if (unitPrice !== null && (isNaN(unitPrice) || unitPrice < 0)) {
      unitPrice = null;
    }

    // 2. Discount Resolution
    const customerDiscount = await this.prisma.customerMonthlyDiscount.findFirst({
      where: {
        customerId,
        companyId,
        fiscalYear: year,
        periodMonth: month,
        deletedAt: null,
      },
    });

    let discountPct = 0;
    if (customerDiscount) {
      discountPct = Number(customerDiscount.discountPct);
    } else if (customer.sectorId) {
      const sectorDiscount = await this.prisma.sectorMonthlyDiscount.findFirst({
        where: {
          sectorId: customer.sectorId,
          companyId,
          fiscalYear: year,
          periodMonth: month,
          deletedAt: null,
        },
      });
      if (sectorDiscount) {
        discountPct = Number(sectorDiscount.discountPct);
      }
    }

    // Ensure discount is valid (between 0 and 100)
    if (isNaN(discountPct) || discountPct < 0) {
      discountPct = 0;
    } else if (discountPct > 100) {
      discountPct = 100;
    }

    return { unitPrice, discountPct };
  }
}
