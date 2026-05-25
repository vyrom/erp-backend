import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WarehouseRepository } from '../../../domain/adapter/repository/warehouse.repository';
import { Warehouse } from '../../../domain/model/warehouse.model';

@Injectable()
export class WarehouseRepositoryImpl implements WarehouseRepository {
  constructor(
    @InjectRepository(Warehouse)
    private readonly repository: Repository<Warehouse>,
  ) {}

  async save(warehouse: Warehouse): Promise<Warehouse> {
    return this.repository.save(warehouse);
  }

  async findById(id: string): Promise<Warehouse | null> {
    return this.repository.findOne({ where: { id }, relations: ['branch'] });
  }

  async findAll(): Promise<Warehouse[]> {
    return this.repository.find({ relations: ['branch'] });
  }

  async findDefault(): Promise<Warehouse | null> {
    return this.repository.findOne({ where: { isDefault: true } });
  }
}
