import {
  StockTransaction,
  StockTransactionType,
} from '../model/stock-transaction.model';
import { InventoryItem } from '../model/inventory-item.model';

export interface StockTransactionService {
  logTransaction(
    product: InventoryItem,
    type: StockTransactionType,
    quantity: number,
    previousStock: number,
    newStock: number,
    reason?: string,
    referenceId?: string,
    warehouseId?: string,
  ): Promise<StockTransaction>;

  getTransactionsByProduct(productId: string): Promise<StockTransaction[]>;
  getAllTransactions(): Promise<StockTransaction[]>;
}
