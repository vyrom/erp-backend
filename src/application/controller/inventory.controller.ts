import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Put,
  Delete,
  Inject,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiBody, ApiSecurity } from '@nestjs/swagger';
import { CreateInventoryItemCommand } from '../../dto/command/create-inventory-item.command';
import { UpdateInventoryItemCommand } from '../../dto/command/update-inventory-item.command';
import { AdjustStockCommand } from '../../dto/command/adjust-stock.command';
import { SaveAction } from '../../dto/command/save-action.enum';
import { InventoryItemResponse } from '../../dto/response/inventory-item.response';
import { UpdateInventoryItemResponse } from '../../dto/response/update-inventory-response';
import { InventoryService } from '../../domain/service/inventory.service';
import { StockTransactionService } from '../../domain/service/stock-transaction.service';
import { StockTransaction } from '../../domain/model/stock-transaction.model';

@ApiTags('inventory')
@ApiSecurity('x-user-id')
@Controller('inventory')
export class InventoryController {
  constructor(
    @Inject('InventoryService')
    private readonly inventoryService: InventoryService,
    @Inject('StockTransactionService')
    private readonly stockTransactionService: StockTransactionService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new inventory item' })
  @ApiBody({ type: CreateInventoryItemCommand })
  @ApiResponse({ status: 201, description: 'Inventory item created successfully', type: UpdateInventoryItemResponse })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(
    @Body() command: CreateInventoryItemCommand,
  ): Promise<UpdateInventoryItemResponse> {
    const saveAction = command.saveAction || SaveAction.SAVE_AND_EDIT;
    const createdItem = await this.inventoryService.createItem(command);
    return UpdateInventoryItemResponse.fromAction(createdItem, saveAction);
  }

  @Get()
  @ApiOperation({ summary: 'Get all inventory items with pagination and filters' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', example: 1 })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page', example: 10 })
  @ApiQuery({ name: 'search', required: false, description: 'Search term' })
  @ApiQuery({ name: 'warehouseId', required: false, description: 'Filter by warehouse ID' })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by item type' })
  @ApiQuery({ name: 'category', required: false, description: 'Filter by category' })
  @ApiResponse({ status: 200, description: 'List of inventory items' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('warehouseId') warehouseId?: string,
    @Query('type') type?: string,
    @Query('category') category?: string,
  ): Promise<{ items: InventoryItemResponse[]; total: number }> {
    const pageNum = page ? Number(page) : 1;
    const limitNum = limit ? Number(limit) : 10;
    const normalizedType = type ? type.toUpperCase() : undefined;
    return this.inventoryService.getAllItems(
      pageNum,
      limitNum,
      search,
      warehouseId,
      normalizedType,
      category,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get inventory item by ID' })
  @ApiParam({ name: 'id', description: 'Inventory item ID' })
  @ApiResponse({ status: 200, description: 'Inventory item details' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  async findOne(@Param('id') id: string): Promise<InventoryItemResponse> {
    return this.inventoryService.getItem(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update inventory item' })
  @ApiParam({ name: 'id', description: 'Inventory item ID' })
  @ApiBody({ type: UpdateInventoryItemCommand })
  @ApiResponse({ status: 200, description: 'Inventory item updated successfully', type: UpdateInventoryItemResponse })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async update(
    @Param('id') id: string,
    @Body() command: UpdateInventoryItemCommand,
  ): Promise<UpdateInventoryItemResponse> {
    const saveAction = command.saveAction || SaveAction.SAVE_AND_EDIT;
    const updatedItem = await this.inventoryService.updateItem(id, command);
    return UpdateInventoryItemResponse.fromAction(updatedItem, saveAction);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete inventory item' })
  @ApiParam({ name: 'id', description: 'Inventory item ID' })
  @ApiResponse({ status: 200, description: 'Inventory item deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.inventoryService.deleteItem(id);
  }

  @Put('pricing/update')
  @ApiOperation({ summary: 'Update pricing for all items' })
  @ApiResponse({ status: 200, description: 'Pricing updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updatePricing(): Promise<void> {
    return this.inventoryService.updatePricing();
  }

  @Post(':id/stock')
  @ApiOperation({ summary: 'Adjust stock for an inventory item' })
  @ApiParam({ name: 'id', description: 'Inventory item ID' })
  @ApiResponse({ status: 200, description: 'Stock adjusted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async adjustStock(
    @Param('id') id: string,
    @Body() command: AdjustStockCommand,
  ): Promise<InventoryItemResponse> {
    return this.inventoryService.adjustStock(
      id,
      command.quantity,
      command.type,
      command.reason,
      command.warehouseId,
    );
  }

  @Get(':id/transactions')
  @ApiOperation({ summary: 'Get stock transactions for an inventory item' })
  @ApiParam({ name: 'id', description: 'Inventory item ID' })
  @ApiResponse({ status: 200, description: 'List of stock transactions' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getTransactions(@Param('id') id: string): Promise<StockTransaction[]> {
    return this.stockTransactionService.getTransactionsByProduct(id);
  }

  @Get(':id/stock-levels')
  @ApiOperation({ summary: 'Get stock levels for an inventory item across warehouses' })
  @ApiParam({ name: 'id', description: 'Inventory item ID' })
  @ApiResponse({ status: 200, description: 'Stock levels by warehouse' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getStockLevels(@Param('id') id: string): Promise<any[]> {
    return this.inventoryService.getStockLevels(id);
  }

  @Get('stats/warehouse/:id')
  @ApiOperation({ summary: 'Get warehouse statistics' })
  @ApiParam({ name: 'id', description: 'Warehouse ID' })
  @ApiResponse({ status: 200, description: 'Warehouse statistics' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getWarehouseStats(@Param('id') id: string): Promise<{
    totalItems: number;
    totalQuantity: number;
    totalValue: number;
    totalCost: number;
  }> {
    return this.inventoryService.getWarehouseStats(id);
  }
}
