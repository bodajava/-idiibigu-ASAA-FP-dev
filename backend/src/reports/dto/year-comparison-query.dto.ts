import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min, Max } from 'class-validator';

export class YearComparisonQueryDto {
  @ApiProperty({ description: 'Current fiscal year', example: 2026 })
  @IsInt()
  @Min(1900)
  @Max(2100)
  @Type(() => Number)
  currentYear!: number;

  @ApiProperty({ description: 'Previous fiscal year', example: 2025 })
  @IsInt()
  @Min(1900)
  @Max(2100)
  @Type(() => Number)
  previousYear!: number;

  @ApiPropertyOptional({ description: 'Site ID filter' })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiPropertyOptional({ description: 'Product ID filter' })
  @IsString()
  @IsOptional()
  productId?: string;

  @ApiPropertyOptional({ description: 'Customer ID filter' })
  @IsString()
  @IsOptional()
  customerId?: string;
}
