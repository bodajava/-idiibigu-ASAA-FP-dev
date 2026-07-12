import { PartialType, ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';
import { CreateMaterialDto } from './create-material.dto';

export class UpdateMaterialDto extends PartialType(CreateMaterialDto) {
  @ApiProperty({ description: 'Current version for optimistic locking', example: 1 })
  @IsInt()
  @Min(1)
  version!: number;
}
