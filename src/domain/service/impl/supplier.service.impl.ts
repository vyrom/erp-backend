import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { SupplierService } from '../supplier.service';
import { SupplierRepository } from '../../adapter/repository/supplier.repository';
import { CreateSupplierCommand } from '../../../dto/command/create-supplier.command';
import { Supplier } from '../../model/supplier.model';

@Injectable()
export class SupplierServiceImpl implements SupplierService {
  constructor(
    @Inject('SupplierRepository')
    private readonly supplierRepository: SupplierRepository,
  ) {}

  async createSupplier(command: CreateSupplierCommand): Promise<Supplier> {
    const supplier = new Supplier();
    supplier.name = command.name;
    supplier.contactName = command.contactName;
    supplier.email = command.email;
    supplier.phone = command.phone;
    supplier.address = command.address;
    return this.supplierRepository.save(supplier);
  }

  async getSupplier(id: string): Promise<Supplier> {
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) {
      throw new NotFoundException(`Supplier with ID ${id} not found`);
    }
    return supplier;
  }

  async getAllSuppliers(): Promise<Supplier[]> {
    return this.supplierRepository.findAll();
  }

  async deleteSupplier(id: string): Promise<void> {
    await this.supplierRepository.delete(id);
  }
}
