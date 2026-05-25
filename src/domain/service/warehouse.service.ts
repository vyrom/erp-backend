import { Warehouse } from '../model/warehouse.model';
import { CreateWarehouseCommand } from '../../dto/command/create-warehouse.command';

export interface WarehouseService {
  createDefaultWarehouse(): Promise<Warehouse>;
  createWarehouse(command: CreateWarehouseCommand): Promise<Warehouse>;
  getDefaultWarehouse(): Promise<Warehouse>;
  getAllWarehouses(): Promise<Warehouse[]>;
  getWarehouse(id: string): Promise<Warehouse>;
}
