import { Supplier } from '../model/supplier.model';
import { CreateSupplierCommand } from '../../dto/command/create-supplier.command';

export interface SupplierService {
  createSupplier(command: CreateSupplierCommand): Promise<Supplier>;
  getSupplier(id: string): Promise<Supplier>;
  getAllSuppliers(): Promise<Supplier[]>;
  deleteSupplier(id: string): Promise<void>;
}
