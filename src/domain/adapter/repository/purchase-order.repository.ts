import { PurchaseOrder } from '../../model/purchase-order.model';

export interface PurchaseOrderRepository {
  save(po: PurchaseOrder): Promise<PurchaseOrder>;
  findById(id: string): Promise<PurchaseOrder | null>;
  findAll(): Promise<PurchaseOrder[]>;
  findBySupplier(supplierId: string): Promise<PurchaseOrder[]>;
}
