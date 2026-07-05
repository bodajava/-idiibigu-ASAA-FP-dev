import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { SetupService } from './setup.service';
import { InitializeSetupDto } from './setup.dto';

@ApiTags('First-run Setup')
@Controller('setup')
export class SetupController {
  constructor(private readonly setupService: SetupService) {}

  @Get('status')
  @ApiOperation({ summary: 'Check whether the system has been initialized' })
  @ApiResponse({ status: 200, description: 'Setup status.' })
  status() {
    return this.setupService.status();
  }

  @Post('initialize')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'First-run initialization: create tenant, company and admin account (only allowed while no users exist)',
  })
  @ApiResponse({ status: 201, description: 'System initialized.' })
  @ApiResponse({ status: 403, description: 'Already initialized.' })
  initialize(@Body() dto: InitializeSetupDto) {
    return this.setupService.initialize(dto);
  }
}
