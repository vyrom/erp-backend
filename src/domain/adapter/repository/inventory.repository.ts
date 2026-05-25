import { InventoryItem } from '../../model/inventory-item.model';

export interface InventoryRepository {
  save(item: InventoryItem): Promise<InventoryItem>;
  findById(id: string): Promise<InventoryItem | null>;
  findBySku(sku: string): Promise<InventoryItem | null>;
  findAll(
    offset?: number,
    limit?: number,
    search?: string,
    type?: string,
    category?: string,
  ): Promise<{ items: InventoryItem[]; total: number }>;
  findAllWithWarehouseStock(
    warehouseId: string,
    offset?: number,
    limit?: number,
    search?: string,
    type?: string,
    category?: string,
  ): Promise<{
    items: InventoryItem[];
    total: number;
    stocks: Map<string, number>;
  }>;
  getWarehouseStats(warehouseId: string): Promise<{
    totalItems: number;
    totalQuantity: number;
    totalValue: number;
    totalCost: number;
  }>;
  delete(id: string): Promise<void>;
}
