import { IsNotEmpty, IsEnum } from 'class-validator';
import { PurchaseOrderStatus } from '../../domain/model/purchase-order.model';

export class UpdatePurchaseStatusCommand {
  @IsNotEmpty()
  @IsEnum(PurchaseOrderStatus)
  status: PurchaseOrderStatus;
}
