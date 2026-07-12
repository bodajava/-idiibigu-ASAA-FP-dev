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
import { CustomerSectorsService } from './customer-sectors.service';
import { CreateCustomerSectorDto, UpdateCustomerSectorDto } from './dto/create-customer-sector.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CompanyId } from '../common/decorators/company.decorator';
import { Request as ExpressRequest } from 'express';
import { AuthUser } from '../auth/auth.service';

interface RequestWithUser extends ExpressRequest {
  user: AuthUser;
}

@ApiTags('Customer Sectors')
@ApiBearerAuth()
@ApiHeader({
  name: 'x-company-id',
  description: 'Company ID header is required',
  required: true,
})
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('customer-sectors')
export class CustomerSectorsController {
  constructor(private readonly sectorsService: CustomerSectorsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new customer sector' })
  @ApiResponse({ status: 201, description: 'Sector created successfully.' })
  create(
    @Body() dto: CreateCustomerSectorDto,
    @CompanyId() companyId: bigint,
    @Request() req: RequestWithUser,
  ) {
    return this.sectorsService.create(
      dto,
      companyId,
      req.user.tenantId,
      req.user.id,
    );
  }

  @Get()
  @ApiOperation({ summary: 'List all customer sectors' })
  @ApiResponse({ status: 200, description: 'List of customer sectors.' })
  findAll(
    @CompanyId() companyId: bigint,
    @Query() paginationDto: PaginationDto,
    @Request() req: RequestWithUser,
  ) {
    return this.sectorsService.findAll(
      companyId,
      req.user.tenantId,
      paginationDto,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a customer sector by ID' })
  findOne(
    @Param('id') id: string,
    @CompanyId() companyId: bigint,
    @Request() req: RequestWithUser,
  ) {
    return this.sectorsService.findOne(
      BigInt(id),
      companyId,
      req.user.tenantId,
    );
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a customer sector' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCustomerSectorDto,
    @CompanyId() companyId: bigint,
    @Request() req: RequestWithUser,
  ) {
    return this.sectorsService.update(
      BigInt(id),
      dto,
      companyId,
      req.user.tenantId,
      req.user.id,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a customer sector' })
  remove(
    @Param('id') id: string,
    @CompanyId() companyId: bigint,
    @Request() req: RequestWithUser,
  ) {
    return this.sectorsService.remove(
      BigInt(id),
      companyId,
      req.user.tenantId,
      req.user.id,
    );
  }
}
