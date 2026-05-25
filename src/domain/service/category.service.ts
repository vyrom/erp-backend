import { Category } from '../model/category.model';

export interface CategoryService {
  createCategory(name: string, description?: string): Promise<Category>;
  getAllCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category>;
  updateCategory(
    id: string,
    name: string,
    description?: string,
  ): Promise<Category>;
  deleteCategory(id: string): Promise<void>;
}
