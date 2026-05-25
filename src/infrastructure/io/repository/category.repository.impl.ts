import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Category } from '../../../domain/model/category.model';
import { CategoryRepository } from '../../../domain/adapter/repository/category.repository';

@Injectable()
export class CategoryRepositoryImpl implements CategoryRepository {
  private readonly repository: Repository<Category>;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {
    this.repository = this.dataSource.getRepository(Category);
  }

  async save(category: Category): Promise<Category> {
    return this.repository.save(category);
  }

  async findById(id: string): Promise<Category | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findAll(): Promise<Category[]> {
    return this.repository.find({ order: { name: 'ASC' } });
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
