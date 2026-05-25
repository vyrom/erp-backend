import { Unit } from '../model/unit.model';

export interface UnitService {
  createUnit(name: string, description?: string): Promise<Unit>;
  getAllUnits(): Promise<Unit[]>;
  getUnit(id: string): Promise<Unit>;
  updateUnit(id: string, name: string, description?: string): Promise<Unit>;
  deleteUnit(id: string): Promise<void>;
}
