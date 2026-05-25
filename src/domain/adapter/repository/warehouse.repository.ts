import { Warehouse } from '../../model/warehouse.model';

export interface WarehouseRepository {
  save(warehouse: Warehouse): Promise<Warehouse>;
  findById(id: string): Promise<Warehouse | null>;
  findAll(): Promise<Warehouse[]>;
  findDefault(): Promise<Warehouse | null>;
}
