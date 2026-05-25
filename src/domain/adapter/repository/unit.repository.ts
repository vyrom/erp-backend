import { Unit } from '../../model/unit.model';

export interface UnitRepository {
  save(unit: Unit): Promise<Unit>;
  findById(id: string): Promise<Unit | null>;
  findAll(): Promise<Unit[]>;
  delete(id: string): Promise<void>;
}
