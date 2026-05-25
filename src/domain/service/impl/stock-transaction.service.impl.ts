import { Injectable, Inject } from '@nestjs/common';
import { StockTransactionService } from '../stock-transaction.service';
import { StockTransactionRepository } from '../../adapter/repository/stock-transaction.repository';
import { WarehouseRepository } from '../../adapter/repository/warehouse.repository';
import { NotificationService } from '../notification.service';
import {
  StockTransaction,
  StockTransactionType,
} from '../../model/stock-transaction.model';
import { InventoryItem } from '../../model/inventory-item.model';

@Injectable()
export class StockTransactionServiceImpl implements StockTransactionService {
  constructor(
    @Inject('IStockTransactionRepository')
    private readonly stockTransactionRepository: StockTransactionRepository,
    @Inject('IWarehouseRepository')
    private readonly warehouseRepository: WarehouseRepository,
    @Inject('NotificationService')
    private readonly notificationService: NotificationService,
  ) {}

  async logTransaction(
    product: InventoryItem,
    type: StockTransactionType,
    quantity: number,
    previousStock: number,
    newStock: number,
    reason?: string,
    referenceId?: string,
    warehouseId?: string,
  ): Promise<StockTransaction> {
    const transaction = new StockTransaction();
    transaction.product = product;
    transaction.type = type;
    transaction.quantity = quantity;
    transaction.previousStock = previousStock;
    transaction.newStock = newStock;
    transaction.reason = reason;
    transaction.referenceId = referenceId;

    let warehouse;
    if (warehouseId) {
      const found = await this.warehouseRepository.findById(warehouseId);
      if (found) {
        transaction.warehouse = found;
        warehouse = found;
      }
    } else {
      const defaultWarehouse = await this.warehouseRepository.findDefault();
      if (defaultWarehouse) {
        transaction.warehouse = defaultWarehouse;
        warehouse = defaultWarehouse;
      }
    }

    const saved = await this.stockTransactionRepository.save(transaction);

    if (
      typeof product.reorderLevel === 'number' &&
      product.reorderLevel > 0 &&
      newStock <= product.reorderLevel
    ) {
      await this.notificationService.sendLowStockNotification(
        product,
        transaction.warehouse || warehouse,
        newStock,
      );
    }

    return saved;
  }

  async getTransactionsByProduct(
    productId: string,
  ): Promise<StockTransaction[]> {
    return this.stockTransactionRepository.findByProductId(productId);
  }

  async getAllTransactions(): Promise<StockTransaction[]> {
    return this.stockTransactionRepository.findAll();
  }
}
