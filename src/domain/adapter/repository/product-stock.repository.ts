import { ProductStock } from '../../model/product-stock.model';

export interface ProductStockRepository {
  save(stock: ProductStock): Promise<ProductStock>;
  findByProductAndWarehouse(
    productId: string,
    warehouseId: string,
  ): Promise<ProductStock | null>;
  findByProduct(productId: string): Promise<ProductStock[]>;
}
