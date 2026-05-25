import { Modifier } from '../../model/modifier.model';

export interface ModifierRepository {
  findAll(): Promise<Modifier[]>;
  findById(id: string): Promise<Modifier | null>;
  findByName(name: string): Promise<Modifier | null>;
  save(modifier: Modifier): Promise<Modifier>;
  delete(id: string): Promise<void>;
}
