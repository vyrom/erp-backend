import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Supplier } from '../../../domain/model/supplier.model';
import { SupplierRepository } from '../../../domain/adapter/repository/supplier.repository';

@Injectable()
export class SupplierRepositoryImpl implements SupplierRepository {
  private readonly repository: Repository<Supplier>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(Supplier);
  }

  async save(supplier: Supplier): Promise<Supplier> {
    return this.repository.save(supplier);
  }

  async findById(id: string): Promise<Supplier | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findAll(): Promise<Supplier[]> {
    return this.repository.find({ order: { name: 'ASC' } });
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
