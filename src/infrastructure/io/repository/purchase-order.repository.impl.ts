import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { PurchaseOrder } from '../../../domain/model/purchase-order.model';
import { PurchaseOrderRepository } from '../../../domain/adapter/repository/purchase-order.repository';

@Injectable()
export class PurchaseOrderRepositoryImpl implements PurchaseOrderRepository {
  private readonly repository: Repository<PurchaseOrder>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(PurchaseOrder);
  }

  async save(po: PurchaseOrder): Promise<PurchaseOrder> {
    return this.repository.save(po);
  }

  async findById(id: string): Promise<PurchaseOrder | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['supplier', 'warehouse', 'items', 'items.product'],
    });
  }

  async findAll(): Promise<PurchaseOrder[]> {
    return this.repository.find({
      relations: ['supplier', 'warehouse'],
      order: { createdAt: 'DESC' },
    });
  }

  async findBySupplier(supplierId: string): Promise<PurchaseOrder[]> {
    return this.repository.find({
      where: { supplier: { id: supplierId } },
      relations: ['warehouse'],
      order: { createdAt: 'DESC' },
    });
  }
}
