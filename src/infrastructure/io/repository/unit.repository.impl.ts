import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Unit } from '../../../domain/model/unit.model';
import { UnitRepository } from '../../../domain/adapter/repository/unit.repository';

@Injectable()
export class UnitRepositoryImpl implements UnitRepository {
  private readonly repository: Repository<Unit>;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {
    this.repository = this.dataSource.getRepository(Unit);
  }

  async save(unit: Unit): Promise<Unit> {
    return this.repository.save(unit);
  }

  async findById(id: string): Promise<Unit | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findAll(): Promise<Unit[]> {
    return this.repository.find({ order: { name: 'ASC' } });
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
