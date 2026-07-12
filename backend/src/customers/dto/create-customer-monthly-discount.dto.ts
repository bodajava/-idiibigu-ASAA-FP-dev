import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsNumber, IsInt, Min, Max, MaxLength } from 'class-validator';

export class CreateCustomerMonthlyDiscountDto {
  @ApiProperty({
    description: 'The customer ID associated with the discount',
    example: '1',
  })
  @IsString({ message: 'customerId must be a string' })
  @IsNotEmpty({ message: 'customerId is required' })
  customerId!: string;

  @ApiProperty({
    description: 'The fiscal year',
    example: 2026,
  })
  @IsNumber({}, { message: 'fiscalYear must be a number' })
  @IsNotEmpty({ message: 'fiscalYear is required' })
  fiscalYear!: number;

  @ApiProperty({
    description: 'The period month (1 to 12)',
    example: 6,
  })
  @IsNumber({}, { message: 'periodMonth must be a number' })
  @Min(1, { message: 'periodMonth must be at least 1' })
  @Max(12, { message: 'periodMonth cannot exceed 12' })
  @IsNotEmpty({ message: 'periodMonth is required' })
  periodMonth!: number;

  @ApiPropertyOptional({
    description: 'The discount percentage (0 to 100)',
    example: 5.0,
  })
  @IsNumber({}, { message: 'discountPct must be a number' })
  @Min(0, { message: 'discountPct cannot be negative' })
  @Max(100, { message: 'discountPct cannot exceed 100' })
  @IsOptional()
  discountPct?: number;

  @ApiPropertyOptional({
    description: 'Fixed discount amount override',
    example: 100.0,
  })
  @IsNumber({}, { message: 'fixedDiscountAmount must be a number' })
  @Min(0, { message: 'fixedDiscountAmount cannot be negative' })
  @IsOptional()
  fixedDiscountAmount?: number;

  @ApiPropertyOptional({
    description: 'Notes or justifications for the discount',
    example: 'Volume discount promo',
    maxLength: 500,
  })
  @IsString({ message: 'notes must be a string' })
  @IsOptional()
  @MaxLength(500, { message: 'notes cannot exceed 500 characters' })
  notes?: string;

  @ApiPropertyOptional({
    description: 'Draft or approved status',
    example: 'draft',
  })
  @IsString()
  @IsOptional()
  status?: string;
}

export class UpdateCustomerMonthlyDiscountDto {
  @ApiProperty({ description: 'Current version for optimistic locking', example: 1 })
  @IsInt()
  @Min(1)
  version!: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  discountPct?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  fixedDiscountAmount?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @MaxLength(500)
  notes?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  status?: string;
}
