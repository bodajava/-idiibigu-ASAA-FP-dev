import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiHeader,
  ApiResponse,
} from '@nestjs/swagger';
import { CustomerMonthlyDiscountsService } from './customer-monthly-discounts.service';
import { CreateCustomerMonthlyDiscountDto, UpdateCustomerMonthlyDiscountDto } from './dto/create-customer-monthly-discount.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CompanyId } from '../common/decorators/company.decorator';
import { Request as ExpressRequest } from 'express';
import { AuthUser } from '../auth/auth.service';

interface RequestWithUser extends ExpressRequest {
  user: AuthUser;
}

@ApiTags('Customer Monthly Discounts')
@ApiBearerAuth()
@ApiHeader({
  name: 'x-company-id',
  description: 'Company ID header is required',
  required: true,
})
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('customer-monthly-discounts')
export class CustomerMonthlyDiscountsController {
  constructor(private readonly discountsService: CustomerMonthlyDiscountsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new customer monthly discount configuration' })
  @ApiResponse({ status: 201, description: 'Discount created successfully.' })
  create(
    @Body() dto: CreateCustomerMonthlyDiscountDto,
    @CompanyId() companyId: bigint,
    @Request() req: RequestWithUser,
  ) {
    return this.discountsService.create(
      dto,
      companyId,
      req.user.tenantId,
      req.user.id,
      req.user.role?.name ?? '',
      (req as any).body?.overrideReason,
    );
  }

  @Get()
  @ApiOperation({ summary: 'List all customer monthly discounts' })
  @ApiResponse({ status: 200, description: 'List of discounts.' })
  findAll(
    @CompanyId() companyId: bigint,
    @Query() paginationDto: PaginationDto,
    @Request() req: RequestWithUser,
  ) {
    return this.discountsService.findAll(
      companyId,
      req.user.tenantId,
      paginationDto,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a customer monthly discount by ID' })
  findOne(
    @Param('id') id: string,
    @CompanyId() companyId: bigint,
    @Request() req: RequestWithUser,
  ) {
    return this.discountsService.findOne(
      BigInt(id),
      companyId,
      req.user.tenantId,
    );
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a customer monthly discount' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCustomerMonthlyDiscountDto,
    @CompanyId() companyId: bigint,
    @Request() req: RequestWithUser,
  ) {
    return this.discountsService.update(
      BigInt(id),
      dto,
      companyId,
      req.user.tenantId,
      req.user.id,
      req.user.role?.name ?? '',
      (req as any).body?.overrideReason,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a customer monthly discount' })
  remove(
    @Param('id') id: string,
    @CompanyId() companyId: bigint,
    @Request() req: RequestWithUser,
  ) {
    return this.discountsService.remove(
      BigInt(id),
      companyId,
      req.user.tenantId,
      req.user.id,
      req.user.role?.name ?? '',
      (req as any).body?.overrideReason,
    );
  }
}
