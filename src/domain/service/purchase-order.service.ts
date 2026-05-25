import { PurchaseOrder } from '../model/purchase-order.model';
import { CreatePurchaseOrderCommand } from '../../dto/command/create-purchase-order.command';
import { UpdatePurchaseStatusCommand } from '../../dto/command/update-purchase-status.command';

export interface PurchaseOrderService {
  createPurchaseOrder(
    command: CreatePurchaseOrderCommand,
  ): Promise<PurchaseOrder>;
  getPurchaseOrder(id: string): Promise<PurchaseOrder>;
  getAllPurchaseOrders(): Promise<PurchaseOrder[]>;
  updateStatus(
    id: string,
    command: UpdatePurchaseStatusCommand,
  ): Promise<PurchaseOrder>;
  addPayment(id: string, amount: number): Promise<PurchaseOrder>;
}
