import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ description: 'The current password', example: 'OldP@ss123' })
  @IsString()
  @IsNotEmpty({ message: 'Current password is required' })
  currentPassword!: string;

  @ApiProperty({
    description: 'The new password (min 6 characters)',
    example: 'NewP@ss456',
    minLength: 6,
  })
  @IsString()
  @MinLength(6, { message: 'New password must be at least 6 characters' })
  @MaxLength(255)
  newPassword!: string;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({ description: 'Full name', example: 'Ahmed Ali' })
  @IsString()
  @IsOptional()
  @MaxLength(160)
  name?: string;

  @ApiPropertyOptional({
    description: 'Email address',
    example: 'ahmed@company.com',
  })
  @IsEmail({}, { message: 'Invalid email address' })
  @IsOptional()
  @MaxLength(190)
  email?: string;

  @ApiPropertyOptional({ description: 'Phone number', example: '+2010000000' })
  @IsString()
  @IsOptional()
  @MaxLength(40)
  phone?: string;
}
