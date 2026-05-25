import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  IsOptional,
} from 'class-validator';
import { StockTransactionType } from '../../domain/model/stock-transaction.model';

export class AdjustStockCommand {
  @IsInt()
  @IsPositive()
  quantity: number;

  @IsEnum(StockTransactionType)
  type: StockTransactionType;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsString()
  @IsOptional()
  warehouseId?: string;
}
