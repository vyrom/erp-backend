import { IsNotEmpty, IsString, IsBoolean, IsOptional } from 'class-validator';

export class CreateWarehouseCommand {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
