import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min, Max } from 'class-validator';

export class ProductionPlanQueryDto {
  @ApiPropertyOptional({ description: 'Site ID filter' })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiPropertyOptional({ description: 'Fiscal year filter', example: 2026 })
  @IsInt()
  @Min(1900)
  @Max(2100)
  @Type(() => Number)
  @IsOptional()
  fiscalYear?: number;

  @ApiPropertyOptional({ description: 'Period month filter (1-12)', example: 6 })
  @IsInt()
  @Min(1)
  @Max(12)
  @Type(() => Number)
  @IsOptional()
  periodMonth?: number;
}
