import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Inject,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiSecurity } from '@nestjs/swagger';
import { SupplierService } from '../../domain/service/supplier.service';
import { CreateSupplierCommand } from '../../dto/command/create-supplier.command';
import { Supplier } from '../../domain/model/supplier.model';

@ApiTags('suppliers')
@ApiSecurity('x-user-id')
@Controller('suppliers')
export class SupplierController {
  constructor(
    @Inject('SupplierService')
    private readonly supplierService: SupplierService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new supplier' })
  @ApiResponse({ status: 201, description: 'Supplier created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(@Body() command: CreateSupplierCommand): Promise<Supplier> {
    return this.supplierService.createSupplier(command);
  }

  @Get()
  @ApiOperation({ summary: 'Get all suppliers' })
  @ApiResponse({ status: 200, description: 'List of suppliers' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(): Promise<Supplier[]> {
    return this.supplierService.getAllSuppliers();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get supplier by ID' })
  @ApiParam({ name: 'id', description: 'Supplier ID' })
  @ApiResponse({ status: 200, description: 'Supplier details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Supplier not found' })
  async findOne(@Param('id') id: string): Promise<Supplier> {
    return this.supplierService.getSupplier(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete supplier' })
  @ApiParam({ name: 'id', description: 'Supplier ID' })
  @ApiResponse({ status: 200, description: 'Supplier deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async delete(@Param('id') id: string): Promise<void> {
    return this.supplierService.deleteSupplier(id);
  }
}
