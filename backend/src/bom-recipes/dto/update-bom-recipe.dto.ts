import { PartialType, ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';
import { CreateBomRecipeDto } from './create-bom-recipe.dto';

export class UpdateBomRecipeDto extends PartialType(CreateBomRecipeDto) {
  @ApiProperty({ description: 'Current lock version for optimistic locking', example: 1 })
  @IsInt()
  @Min(1)
  lockVersion!: number;
}
