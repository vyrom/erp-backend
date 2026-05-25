import { CreateInventoryItemCommand } from '../../dto/command/create-inventory-item.command';
import { UpdateInventoryItemCommand } from '../../dto/command/update-inventory-item.command';
import { InventoryItemResponse } from '../../dto/response/inventory-item.response';
import { StockTransactionType } from '../model/stock-transaction.model';

export interface InventoryService {
  createItem(
    command: CreateInventoryItemCommand,
  ): Promise<InventoryItemResponse>;
  getItem(id: string): Promise<InventoryItemResponse>;
  getAllItems(
    page?: number,
    limit?: number,
    search?: string,
    warehouseId?: string,
    type?: string,
    category?: string,
  ): Promise<{ items: InventoryItemResponse[]; total: number }>;
  updateItem(
    id: string,
    command: UpdateInventoryItemCommand,
  ): Promise<InventoryItemResponse>;
  deleteItem(id: string): Promise<void>;
  updatePricing(): Promise<void>;
  adjustStock(
    id: string,
    quantity: number,
    type: StockTransactionType,
    reason: string,
    warehouseId?: string,
  ): Promise<InventoryItemResponse>;
  getStockLevels(id: string): Promise<any[]>;
  getWarehouseStats(warehouseId: string): Promise<{
    totalItems: number;
    totalQuantity: number;
    totalValue: number;
    totalCost: number;
  }>;
}
