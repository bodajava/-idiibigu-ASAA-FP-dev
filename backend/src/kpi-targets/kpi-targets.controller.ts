import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiHeader,
  ApiOperation,
} from '@nestjs/swagger';
import { KpiTargetsService } from './kpi-targets.service';
import { CreateKpiTargetDto } from './dto/create-kpi-target.dto';
import { KpiTargetQueryDto } from './dto/kpi-target-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CompanyId } from '../common/decorators/company.decorator';

@ApiTags('KPI Targets')
@ApiBearerAuth()
@ApiHeader({
  name: 'x-company-id',
  description: 'Company ID header is required',
  required: true,
})
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('kpi-targets')
export class KpiTargetsController {
  constructor(private readonly service: KpiTargetsService) {}

  @Post()
  @Roles('admin', 'fpna_manager')
  @ApiOperation({ summary: 'Create a KPI target' })
  create(
    @Request() req: any,
    @CompanyId() companyId: bigint,
    @Body() dto: CreateKpiTargetDto,
  ) {
    return this.service.create(companyId, BigInt(req.user.id), dto);
  }

  @Get()
  @Roles('admin', 'fpna_manager', 'financial_analyst', 'viewer')
  @ApiOperation({ summary: 'Get all KPI targets (paginated)' })
  findAll(
    @CompanyId() companyId: bigint,
    @Query() queryDto: KpiTargetQueryDto,
  ) {
    return this.service.findAll(
      companyId,
      queryDto.fiscalYear,
      queryDto.category,
      queryDto.siteId ? Number(queryDto.siteId) : undefined,
      queryDto.page,
      queryDto.limit,
      queryDto.search,
    );
  }

  @Patch(':id')
  @Roles('admin', 'fpna_manager')
  @ApiOperation({ summary: 'Update a KPI target' })
  update(
    @Request() req: any,
    @CompanyId() companyId: bigint,
    @Param('id') id: string,
    @Body() dto: Partial<CreateKpiTargetDto>,
  ) {
    const tenantId = BigInt(req.user.tenantId);
    const userId = BigInt(req.user.id);
    return this.service.update(BigInt(id), companyId, dto, tenantId, userId);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Delete a KPI target' })
  remove(
    @Request() req: any,
    @CompanyId() companyId: bigint,
    @Param('id') id: string,
  ) {
    const tenantId = BigInt(req.user.tenantId);
    const userId = BigInt(req.user.id);
    return this.service.remove(BigInt(id), companyId, tenantId, userId);
  }
}
