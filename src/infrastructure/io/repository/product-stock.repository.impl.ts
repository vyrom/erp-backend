import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductStockRepository } from '../../../domain/adapter/repository/product-stock.repository';
import { ProductStock } from '../../../domain/model/product-stock.model';

@Injectable()
export class ProductStockRepositoryImpl implements ProductStockRepository {
  constructor(
    @InjectRepository(ProductStock)
    private readonly repository: Repository<ProductStock>,
  ) {}

  async save(stock: ProductStock): Promise<ProductStock> {
    return this.repository.save(stock);
  }

  async findByProductAndWarehouse(
    productId: string,
    warehouseId: string,
  ): Promise<ProductStock | null> {
    return this.repository.findOne({
      where: { product: { id: productId }, warehouse: { id: warehouseId } },
      relations: ['warehouse'],
    });
  }

  async findByProduct(productId: string): Promise<ProductStock[]> {
    return this.repository.find({
      where: { product: { id: productId } },
      relations: ['warehouse'],
    });
  }
}
