import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { UnitService } from '../unit.service';
import { UnitRepository } from '../../adapter/repository/unit.repository';
import { Unit } from '../../model/unit.model';

@Injectable()
export class UnitServiceImpl implements UnitService {
  constructor(
    @Inject('UnitRepository')
    private readonly unitRepository: UnitRepository,
  ) {}

  async createUnit(name: string, description?: string): Promise<Unit> {
    const unit = new Unit();
    unit.name = name;
    unit.description = description || '';

    try {
      return await this.unitRepository.save(unit);
    } catch (error: any) {
      if (error.code === '23505') {
        // Postgres unique violation code
        throw new ConflictException(`Unit with name "${name}" already exists`);
      }
      throw error;
    }
  }

  async getAllUnits(): Promise<Unit[]> {
    return this.unitRepository.findAll();
  }

  async getUnit(id: string): Promise<Unit> {
    const unit = await this.unitRepository.findById(id);
    if (!unit) {
      throw new NotFoundException(`Unit with ID ${id} not found`);
    }
    return unit;
  }

  async updateUnit(
    id: string,
    name: string,
    description?: string,
  ): Promise<Unit> {
    const unit = await this.getUnit(id);
    unit.name = name;
    if (description !== undefined) {
      unit.description = description;
    }

    try {
      return await this.unitRepository.save(unit);
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException(`Unit with name "${name}" already exists`);
      }
      throw error;
    }
  }

  async deleteUnit(id: string): Promise<void> {
    const unit = await this.getUnit(id);
    await this.unitRepository.delete(id);
  }
}
