import { Controller, Get, Inject, Param, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiSecurity } from '@nestjs/swagger';
import { WarehouseService } from '../../domain/service/warehouse.service';
import { Warehouse } from '../../domain/model/warehouse.model';
import { CreateWarehouseCommand } from '../../dto/command/create-warehouse.command';

@ApiTags('warehouses')
@ApiSecurity('x-user-id')
@Controller('warehouses')
export class WarehouseController {
  constructor(
    @Inject('WarehouseService')
    private readonly warehouseService: WarehouseService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new warehouse' })
  @ApiResponse({ status: 201, description: 'Warehouse created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(@Body() command: CreateWarehouseCommand): Promise<Warehouse> {
    return this.warehouseService.createWarehouse(command);
  }

  @Get()
  @ApiOperation({ summary: 'Get all warehouses' })
  @ApiResponse({ status: 200, description: 'List of warehouses' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(): Promise<Warehouse[]> {
    return this.warehouseService.getAllWarehouses();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get warehouse by ID' })
  @ApiParam({ name: 'id', description: 'Warehouse ID' })
  @ApiResponse({ status: 200, description: 'Warehouse details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Warehouse not found' })
  async findOne(@Param('id') id: string): Promise<Warehouse> {
    return this.warehouseService.getWarehouse(id);
  }
}
