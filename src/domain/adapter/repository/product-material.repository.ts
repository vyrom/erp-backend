import { ProductMaterial } from '../../model/product-material.model';

export interface ProductMaterialRepository {
  findByProductId(productId: string): Promise<ProductMaterial[]>;
  save(material: ProductMaterial): Promise<ProductMaterial>;
  deleteByProductId(productId: string): Promise<void>;
}
