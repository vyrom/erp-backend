import { Order } from '../model/order.model';
import { InventoryItem } from '../model/inventory-item.model';
import { Warehouse } from '../model/warehouse.model';

export interface NotificationService {
  sendOrderNotification(order: Order): Promise<void>;

  sendLowStockNotification(
    product: InventoryItem,
    warehouse: Warehouse | undefined,
    quantity: number,
  ): Promise<void>;
}
