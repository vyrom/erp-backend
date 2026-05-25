import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ProductMaterialRepository } from '../../../domain/adapter/repository/product-material.repository';
import { ProductMaterial } from '../../../domain/model/product-material.model';

@Injectable()
export class ProductMaterialRepositoryImpl implements ProductMaterialRepository {
  private readonly repository: Repository<ProductMaterial>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(ProductMaterial);
  }

  async findByProductId(productId: string): Promise<ProductMaterial[]> {
    return this.repository.find({
      where: { product: { id: productId } },
      relations: ['material'],
    });
  }

  async save(material: ProductMaterial): Promise<ProductMaterial> {
    return this.repository.save(material);
  }

  async deleteByProductId(productId: string): Promise<void> {
    await this.repository.delete({ product: { id: productId } });
  }
}
