import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CompanyId } from '../common/decorators/company.decorator';
import { OrgSettingsService } from './org-settings.service';
import type { OrgSettingsPayload } from './org-settings.service';

@ApiTags('Organization Settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('org-settings')
export class OrgSettingsController {
  constructor(private readonly service: OrgSettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get company location / tax / e-invoicing settings' })
  getSettings(@CompanyId() companyId: bigint) {
    return this.service.getSettings(companyId);
  }

  @Put()
  @ApiOperation({ summary: 'Update company location / tax / e-invoicing settings' })
  updateSettings(
    @CompanyId() companyId: bigint,
    @Body() dto: OrgSettingsPayload,
  ) {
    return this.service.updateSettings(companyId, dto);
  }
}
