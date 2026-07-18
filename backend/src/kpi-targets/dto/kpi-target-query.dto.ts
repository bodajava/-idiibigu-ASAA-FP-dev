import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min, Max } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class KpiTargetQueryDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Fiscal year filter', example: 2026 })
  @IsInt()
  @Min(1900)
  @Max(2100)
  @Type(() => Number)
  @IsOptional()
  fiscalYear?: number;

  @ApiPropertyOptional({ description: 'Category filter' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ description: 'Site ID filter' })
  @IsString()
  @IsOptional()
  siteId?: string;
}
