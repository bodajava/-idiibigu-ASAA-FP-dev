import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class InitializeSetupDto {
  @ApiProperty({ description: 'Company / organization name', example: 'My Company' })
  @IsString()
  @IsNotEmpty({ message: 'Company name is required' })
  @MaxLength(180)
  companyName!: string;

  @ApiPropertyOptional({ description: 'Legal (registered) name' })
  @IsString()
  @IsOptional()
  @MaxLength(220)
  legalName?: string;

  @ApiPropertyOptional({ description: 'Default currency code', example: 'EGP' })
  @IsString()
  @IsOptional()
  @MaxLength(3)
  currency?: string;

  @ApiPropertyOptional({ description: 'Country code', example: 'EG' })
  @IsString()
  @IsOptional()
  @MaxLength(8)
  country?: string;

  @ApiPropertyOptional({ description: 'Tax registration number' })
  @IsString()
  @IsOptional()
  @MaxLength(80)
  taxNumber?: string;

  @ApiPropertyOptional({ description: 'Fiscal year start month (1-12)', example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  @IsOptional()
  fiscalYearStartMonth?: number;

  @ApiProperty({ description: 'Administrator full name', example: 'Ahmed Ali' })
  @IsString()
  @IsNotEmpty({ message: 'Admin name is required' })
  @MaxLength(160)
  adminName!: string;

  @ApiProperty({ description: 'Administrator email (login)', example: 'admin@company.com' })
  @IsEmail({}, { message: 'Invalid email address' })
  @MaxLength(190)
  adminEmail!: string;

  @ApiProperty({ description: 'Administrator password (min 6 chars)', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  @MaxLength(255)
  adminPassword!: string;
}
