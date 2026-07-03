import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class ContactDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  fullName!: string;

  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  inquiryType!: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  subject!: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(10000)
  message!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  priority?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  anyDeskId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  sourcePage?: string;

  @IsOptional()
  @IsString()
  deviceInfo?: string;

  @IsOptional()
  @IsString()
  appErrors?: string;

  // base64 encoded attachment (image or video, max ~10MB)
  @IsOptional()
  @IsString()
  attachmentBase64?: string;

  @IsOptional()
  @IsString()
  @MaxLength(260)
  attachmentName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  attachmentMime?: string;
}
