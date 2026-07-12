import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsNumber, IsArray, ValidateNested, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class MonthlyPriceDto {
  @ApiProperty({ description: 'The month (1-12)', example: 1 })
  @IsNumber()
  @Min(1)
  @Max(12)
  periodMonth!: number;

  @ApiProperty({ description: 'The unit price for this month', example: 10.5 })
  @IsNumber()
  @Min(0)
  unitPrice!: number;

  @ApiPropertyOptional({ description: 'Optional line notes', example: 'Summer discount' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class PriceListLineDto {
  @ApiProperty({ description: 'The product ID', example: '1' })
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @ApiProperty({ description: 'List of monthly prices', type: [MonthlyPriceDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MonthlyPriceDto)
  monthlyPrices!: MonthlyPriceDto[];
}

export class CreateCustomerPriceListDto {
  @ApiProperty({ description: 'The name of the price list', example: 'Standard Price List 2026' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'The customer ID', example: '1' })
  @IsString()
  @IsNotEmpty()
  customerId!: string;

  @ApiProperty({ description: 'The fiscal year', example: 2026 })
  @IsNumber()
  @IsNotEmpty()
  fiscalYear!: number;

  @ApiPropertyOptional({ description: 'The currency code', default: 'USD' })
  @IsString()
  @IsOptional()
  currencyCode?: string;

  @ApiPropertyOptional({ description: 'Optional price list notes', example: 'Notes...' })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ description: 'List of product pricing lines', type: [PriceListLineDto] })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => PriceListLineDto)
  lines?: PriceListLineDto[];
}

export class UpdateCustomerPriceListDto {
  @ApiProperty({ description: 'Current version tag for optimistic locking (e.g. "v1")', example: 'v1' })
  @IsString()
  @IsNotEmpty()
  version!: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({ type: [PriceListLineDto] })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => PriceListLineDto)
  lines?: PriceListLineDto[];
}
