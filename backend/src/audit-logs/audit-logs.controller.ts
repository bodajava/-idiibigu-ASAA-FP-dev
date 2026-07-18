import {
  Controller,
  Get,
  Param,
  UseGuards,
  Query,
  Request,
  Res,
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { AuditLogsService } from './audit-logs.service';
import { AuditLogResponseDto } from './dto/audit-log-response.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuthUser } from '../auth/auth.service';
import { Request as ExpressRequest } from 'express';
import type { Response } from 'express';
import { sendCsv } from '../common/utils/csv.util';

interface RequestWithUser extends ExpressRequest {
  user: AuthUser;
}

@ApiTags('Audit Logs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('audit-logs')
export class AuditLogsController {
  private readonly logger = new Logger(AuditLogsController.name);
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  @ApiOperation({ summary: 'List all audit logs under the user tenant' })
  @ApiResponse({ status: 200 })
  findAll(
    @Query() paginationDto: PaginationDto,
    @Request() req: RequestWithUser,
  ): Promise<{ total: number; data: AuditLogResponseDto[] }> {
    return this.auditLogsService.findAll(req.user.tenantId, paginationDto);
  }

  @Get('export')
  @ApiOperation({ summary: 'Export audit logs as CSV' })
  @ApiResponse({ status: 200, description: 'CSV file returned.' })
  async exportCsv(
    @Query() paginationDto: PaginationDto,
    @Request() req: RequestWithUser,
    @Res() res: Response,
  ) {
    const LIMIT = 100_000;
    const result = await this.auditLogsService.findAll(req.user.tenantId, {
      ...paginationDto,
      page: 1,
      limit: LIMIT,
    });
    const rows = (result.data ?? []) as unknown as Record<string, unknown>[];
    const total = (result.total ?? rows.length) as number;
    if (total > LIMIT) {
      this.logger.warn(`Audit-log export truncated: ${total} available, ${LIMIT} exported (cap ${LIMIT})`);
      res.setHeader('X-Export-Truncated', `available=${total}&limit=${LIMIT}`);
    }
    const safeCols = ['id', 'tenantId', 'userId', 'entityType', 'entityId', 'action', 'ipAddress', 'userAgent', 'createdAt'];
    sendCsv(res, 'audit-logs.csv', rows, safeCols);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific audit log record' })
  @ApiResponse({ status: 200, type: AuditLogResponseDto })
  findOne(
    @Param('id') id: string,
    @Request() req: RequestWithUser,
  ): Promise<AuditLogResponseDto> {
    return this.auditLogsService.findOne(BigInt(id), req.user.tenantId);
  }
}
