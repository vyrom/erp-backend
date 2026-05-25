import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { WarehouseService } from '../warehouse.service';
import { WarehouseRepository } from '../../adapter/repository/warehouse.repository';
import { BranchRepository } from '../../adapter/repository/branch.repository';
import { Warehouse } from '../../model/warehouse.model';
import { Branch } from '../../model/branch.model';
import { CreateWarehouseCommand } from '../../../dto/command/create-warehouse.command';

@Injectable()
export class WarehouseServiceImpl implements WarehouseService {
  constructor(
    @Inject('IWarehouseRepository')
    private readonly warehouseRepository: WarehouseRepository,
    @Inject('IBranchRepository')
    private readonly branchRepository: BranchRepository,
  ) {}

  async createWarehouse(command: CreateWarehouseCommand): Promise<Warehouse> {
    // For now, attach to Default Branch or create a new one if we had BranchId in command
    // Simplification: All warehouses attach to "Main Branch" unless specified (future)
    let defaultBranch = await this.branchRepository.findByName('Main Branch');
    if (!defaultBranch) {
      const newBranch = new Branch();
      newBranch.name = 'Main Branch';
      newBranch.location = 'Headquarters';
      defaultBranch = await this.branchRepository.save(newBranch);
    }

    const warehouse = new Warehouse();
    warehouse.name = command.name;
    warehouse.branch = defaultBranch;
    warehouse.isDefault = command.isDefault || false;

    // If setting as default, unset others? (Optional logic, skipping for now)

    return this.warehouseRepository.save(warehouse);
  }

  async createDefaultWarehouse(): Promise<Warehouse> {
    const existing = await this.warehouseRepository.findDefault();
    if (existing) return existing;

    // Create Default Branch first
    let defaultBranch = await this.branchRepository.findByName('Main Branch');
    if (!defaultBranch) {
      const newBranch = new Branch();
      newBranch.name = 'Main Branch';
      newBranch.location = 'Headquarters';
      defaultBranch = await this.branchRepository.save(newBranch);
    }

    const warehouse = new Warehouse();
    warehouse.name = 'Main Warehouse';
    warehouse.branch = defaultBranch;
    warehouse.isDefault = true;

    return this.warehouseRepository.save(warehouse);
  }

  async getDefaultWarehouse(): Promise<Warehouse> {
    const warehouse = await this.warehouseRepository.findDefault();
    if (!warehouse) {
      return this.createDefaultWarehouse();
    }
    return warehouse;
  }

  async getAllWarehouses(): Promise<Warehouse[]> {
    return this.warehouseRepository.findAll();
  }

  async getWarehouse(id: string): Promise<Warehouse> {
    const warehouse = await this.warehouseRepository.findById(id);
    if (!warehouse) {
      throw new NotFoundException(`Warehouse with ID ${id} not found`);
    }
    return warehouse;
  }
}
