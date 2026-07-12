import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateBudgetCycleDto } from './create-budget-cycle.dto';

export class UpdateBudgetCycleDto extends PartialType(CreateBudgetCycleDto) {
  @ApiPropertyOptional({ description: 'Admin override reason for fiscal period lock' })
  @IsString()
  @IsOptional()
  overrideReason?: string;
}
