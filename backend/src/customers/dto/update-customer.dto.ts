import { PartialType, ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';
import { CreateCustomerDto } from './create-customer.dto';

export class UpdateCustomerDto extends PartialType(CreateCustomerDto) {
  @ApiProperty({ description: 'Current version for optimistic locking', example: 1 })
  @IsInt()
  @Min(1)
  version!: number;
}
