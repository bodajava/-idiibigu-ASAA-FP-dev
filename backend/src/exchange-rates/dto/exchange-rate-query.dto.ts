import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min, Max } from 'class-validator';

export class ExchangeRateQueryDto {
  @ApiPropertyOptional({ description: 'From currency code' })
  @IsString()
  @IsOptional()
  from?: string;

  @ApiPropertyOptional({ description: 'To currency code' })
  @IsString()
  @IsOptional()
  to?: string;

  @ApiPropertyOptional({ description: 'Max records to return', default: 50, minimum: 1, maximum: 1000 })
  @IsInt()
  @Min(1)
  @Max(1000)
  @Type(() => Number)
  @IsOptional()
  limit?: number = 50;
}
