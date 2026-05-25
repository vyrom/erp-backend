import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StockTransactionRepository } from '../../../domain/adapter/repository/stock-transaction.repository';
import { StockTransaction } from '../../../domain/model/stock-transaction.model';

@Injectable()
export class StockTransactionRepositoryImpl implements StockTransactionRepository {
  constructor(
    @InjectRepository(StockTransaction)
    private readonly repository: Repository<StockTransaction>,
  ) {}

  async save(transaction: StockTransaction): Promise<StockTransaction> {
    return this.repository.save(transaction);
  }

  async findByProductId(productId: string): Promise<StockTransaction[]> {
    return this.repository.find({
      where: { product: { id: productId } },
      order: { createdAt: 'DESC' },
      relations: ['product', 'warehouse'],
    });
  }

  async findAll(): Promise<StockTransaction[]> {
    return this.repository.find({
      order: { createdAt: 'DESC' },
      relations: ['product', 'warehouse'],
    });
  }
}
