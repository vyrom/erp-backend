import { StockTransaction } from '../../model/stock-transaction.model';

export interface StockTransactionRepository {
  save(transaction: StockTransaction): Promise<StockTransaction>;
  findByProductId(productId: string): Promise<StockTransaction[]>;
  findAll(): Promise<StockTransaction[]>;
}
