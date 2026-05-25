import { Supplier } from '../../model/supplier.model';

export interface SupplierRepository {
  save(supplier: Supplier): Promise<Supplier>;
  findById(id: string): Promise<Supplier | null>;
  findAll(): Promise<Supplier[]>;
  delete(id: string): Promise<void>;
}
