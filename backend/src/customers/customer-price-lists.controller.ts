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
import { CustomerPriceListsService } from './customer-price-lists.service';
import { CreateCustomerPriceListDto, UpdateCustomerPriceListDto } from './dto/create-customer-price-list.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CompanyId } from '../common/decorators/company.decorator';
import { Request as ExpressRequest } from 'express';
import { AuthUser } from '../auth/auth.service';

interface RequestWithUser extends ExpressRequest {
  user: AuthUser;
}

@ApiTags('Customer Price Lists')
@ApiBearerAuth()
@ApiHeader({
  name: 'x-company-id',
  description: 'Company ID header is required',
  required: true,
})
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('customer-price-lists')
export class CustomerPriceListsController {
  constructor(private readonly priceListsService: CustomerPriceListsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new customer price list (and nested pricing lines)' })
  @ApiResponse({ status: 201, description: 'Price list created successfully.' })
  create(
    @Body() dto: CreateCustomerPriceListDto,
    @CompanyId() companyId: bigint,
    @Request() req: RequestWithUser,
  ) {
    return this.priceListsService.create(
      dto,
      companyId,
      req.user.tenantId,
      req.user.id,
      req.user.role?.name ?? '',
      (req as any).body?.overrideReason,
    );
  }

  @Get()
  @ApiOperation({ summary: 'List all customer price lists' })
  @ApiResponse({ status: 200, description: 'List of price lists.' })
  findAll(
    @CompanyId() companyId: bigint,
    @Query() paginationDto: PaginationDto,
    @Request() req: RequestWithUser,
  ) {
    return this.priceListsService.findAll(
      companyId,
      req.user.tenantId,
      paginationDto,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a customer price list by ID with nested lines' })
  findOne(
    @Param('id') id: string,
    @CompanyId() companyId: bigint,
    @Request() req: RequestWithUser,
  ) {
    return this.priceListsService.findOne(
      BigInt(id),
      companyId,
      req.user.tenantId,
    );
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a customer price list header and optional pricing lines' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCustomerPriceListDto,
    @CompanyId() companyId: bigint,
    @Request() req: RequestWithUser,
  ) {
    return this.priceListsService.update(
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
  @ApiOperation({ summary: 'Soft delete a customer price list' })
  remove(
    @Param('id') id: string,
    @CompanyId() companyId: bigint,
    @Request() req: RequestWithUser,
  ) {
    return this.priceListsService.remove(
      BigInt(id),
      companyId,
      req.user.tenantId,
      req.user.id,
      req.user.role?.name ?? '',
      (req as any).body?.overrideReason,
    );
  }
}
