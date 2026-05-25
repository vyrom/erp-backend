import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Modifier } from '../../../domain/model/modifier.model';
import { ModifierRepository } from '../../../domain/adapter/repository/modifier.repository';

@Injectable()
export class ModifierRepositoryImpl implements ModifierRepository {
  private readonly repository: Repository<Modifier>;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {
    this.repository = this.dataSource.getRepository(Modifier);
  }

  async findAll(): Promise<Modifier[]> {
    return this.repository.find({ relations: ['material'] });
  }

  async findById(id: string): Promise<Modifier | null> {
    return this.repository.findOne({ where: { id }, relations: ['material'] });
  }

  async findByName(name: string): Promise<Modifier | null> {
    return this.repository.findOne({
      where: { name },
      relations: ['material'],
    });
  }

  async save(modifier: Modifier): Promise<Modifier> {
    return this.repository.save(modifier);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
