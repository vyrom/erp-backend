import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CategoryService } from '../category.service';
import { CategoryRepository } from '../../adapter/repository/category.repository';
import { Category } from '../../model/category.model';

@Injectable()
export class CategoryServiceImpl implements CategoryService {
  constructor(
    @Inject('CategoryRepository')
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async createCategory(name: string, description?: string): Promise<Category> {
    const category = new Category();
    category.id = uuidv4();
    category.name = name;
    category.description = description || '';

    try {
      return await this.categoryRepository.save(category);
    } catch (error: any) {
      if (error.code === '23505') {
        // Postgres unique violation code
        throw new ConflictException(
          `Category with name "${name}" already exists`,
        );
      }
      throw error;
    }
  }

  async getAllCategories(): Promise<Category[]> {
    return this.categoryRepository.findAll();
  }

  async getCategory(id: string): Promise<Category> {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  async updateCategory(
    id: string,
    name: string,
    description?: string,
  ): Promise<Category> {
    const category = await this.getCategory(id);
    category.name = name;
    if (description !== undefined) {
      category.description = description;
    }

    try {
      return await this.categoryRepository.save(category);
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException(
          `Category with name "${name}" already exists`,
        );
      }
      throw error;
    }
  }

  async deleteCategory(id: string): Promise<void> {
    const category = await this.getCategory(id);
    await this.categoryRepository.delete(id);
  }
}
