import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { InventoryService } from '../inventory.service';
import { PricingService } from '../pricing.service';
import { StockTransactionService } from '../stock-transaction.service';
import { WarehouseService } from '../warehouse.service';
import { InventoryRepository } from '../../adapter/repository/inventory.repository';
import { ProductStockRepository } from '../../adapter/repository/product-stock.repository';
import { InventoryItem } from '../../model/inventory-item.model';
import { ProductStock } from '../../model/product-stock.model';
import { StockTransactionType } from '../../model/stock-transaction.model';
import { CreateInventoryItemCommand } from '../../../dto/command/create-inventory-item.command';
import { UpdateInventoryItemCommand } from '../../../dto/command/update-inventory-item.command';
import { InventoryItemResponse } from '../../../dto/response/inventory-item.response';

import { ProductMaterialRepository } from '../../adapter/repository/product-material.repository';
import { ProductMaterial } from '../../model/product-material.model';
import { ItemType } from '../../model/inventory-item.model';

@Injectable()
export class InventoryServiceImpl implements InventoryService {
  constructor(
    @Inject('InventoryRepository')
    private readonly inventoryRepository: InventoryRepository,
    @Inject('PricingService')
    private readonly pricingService: PricingService,
    @Inject('StockTransactionService')
    private readonly stockTransactionService: StockTransactionService,
    @Inject('IProductStockRepository')
    private readonly productStockRepository: ProductStockRepository,
    @Inject('WarehouseService')
    private readonly warehouseService: WarehouseService,
    @Inject('ProductMaterialRepository')
    private readonly productMaterialRepository: ProductMaterialRepository,
  ) {}

  async createItem(
    command: CreateInventoryItemCommand,
  ): Promise<InventoryItemResponse> {
    // 1. Calculate price based on item type
    let retailPrice: number;
    let costPrice: number;

    if (
      command.type === ItemType.PRODUCT &&
      command.price !== undefined &&
      command.cost !== undefined
    ) {
      // PRODUCT type: use direct price/cost from command
      retailPrice = command.price;
      costPrice = command.cost;
    } else {
      // RAW_MATERIAL / jewelry type: calculate from metal attributes
      const metalPrice = await this.pricingService.calculateMetalPrice(
        command.attributes?.metalType,
        command.attributes?.metalPurity,
        command.attributes?.metalWeightGrams,
      );
      costPrice = metalPrice + command.laborCost;
      retailPrice = costPrice * 1.5;
    }

    // 2. Create Domain Entity
    const item = new InventoryItem({
      id: uuidv4(),
      sku: command.sku,
      type: command.type || ItemType.PRODUCT,
      name: command.name,
      description: command.description,
      imageUrl: command.imageUrl,
      category: command.category,
      unit: command.unit,
      variants: command.variants,
      modifiers: command.modifiers,
      attributes: command.attributes,
      laborCost: command.laborCost,
      retailPrice: retailPrice,
      cost: costPrice,
      stockQuantity: command.stockQuantity,
      reorderLevel: command.reorderLevel ?? 0,
      reorderQuantity: command.reorderQuantity ?? 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const saved = await this.inventoryRepository.save(item);

    // 2.5 Save Product Materials (Recipe)
    if (command.productMaterials && command.productMaterials.length > 0) {
      for (const pmDto of command.productMaterials) {
        const materialItem = await this.inventoryRepository.findById(
          pmDto.materialId,
        );
        if (materialItem) {
          const productMaterial = new ProductMaterial();
          productMaterial.product = saved;
          productMaterial.material = materialItem;
          productMaterial.quantity = pmDto.quantity;
          await this.productMaterialRepository.save(productMaterial);
        }
      }
    }

    // 3. Create ProductStock for Default Warehouse
    if (saved.stockQuantity > 0) {
      const defaultWarehouse =
        await this.warehouseService.getDefaultWarehouse();
      const productStock = new ProductStock();
      productStock.product = saved;
      productStock.warehouse = defaultWarehouse;
      productStock.quantity = saved.stockQuantity;
      await this.productStockRepository.save(productStock);

      // 4. Log Initial Stock Transaction
      await this.stockTransactionService.logTransaction(
        saved,
        StockTransactionType.IN,
        saved.stockQuantity,
        0,
        saved.stockQuantity,
        'Initial Stock',
        undefined,
        defaultWarehouse.id,
      );
    }

    return InventoryItemResponse.fromDomain(saved);
  }

  async getItem(id: string): Promise<InventoryItemResponse> {
    const item = await this.inventoryRepository.findById(id);
    if (!item) {
      throw new NotFoundException(`Inventory item with ID ${id} not found`);
    }
    return InventoryItemResponse.fromDomain(item);
  }

  async getAllItems(
    page: number = 1,
    limit: number = 10,
    search?: string,
    warehouseId?: string,
    type?: string,
    category?: string,
  ): Promise<{ items: InventoryItemResponse[]; total: number }> {
    const offset = (page - 1) * limit;

    if (warehouseId) {
      const { items, total, stocks } =
        await this.inventoryRepository.findAllWithWarehouseStock(
          warehouseId,
          offset,
          limit,
          search,
          type,
          category,
        );
      return {
        items: items.map((item) =>
          InventoryItemResponse.fromDomain(item, stocks.get(item.id) || 0),
        ),
        total,
      };
    } else {
      const { items, total } = await this.inventoryRepository.findAll(
        offset,
        limit,
        search,
        type,
        category,
      );
      return {
        items: items.map((item) => InventoryItemResponse.fromDomain(item)),
        total,
      };
    }
  }

  async updateItem(
    id: string,
    command: UpdateInventoryItemCommand,
  ): Promise<InventoryItemResponse> {
    const item = await this.inventoryRepository.findById(id);
    if (!item) {
      throw new NotFoundException(`Inventory item with ID ${id} not found`);
    }

    const oldStock = item.stockQuantity;

    // 1. Recalculate price based on item type
    let retailPrice: number;
    let costPrice: number;

    if (
      command.type === ItemType.PRODUCT &&
      command.price !== undefined &&
      command.cost !== undefined
    ) {
      // PRODUCT type: use direct price/cost from command
      retailPrice = command.price;
      costPrice = command.cost;
    } else {
      // RAW_MATERIAL / jewelry type: calculate from metal attributes
      const metalPrice = await this.pricingService.calculateMetalPrice(
        command.attributes?.metalType,
        command.attributes?.metalPurity,
        command.attributes?.metalWeightGrams,
      );
      costPrice = metalPrice + command.laborCost;
      retailPrice = costPrice * 1.5;
    }

    // 2. Update fields
    if (command.sku !== undefined) item.sku = command.sku;
    if (command.type !== undefined) item.type = command.type;
    if (command.name !== undefined) item.name = command.name;
    if (command.description !== undefined) item.description = command.description;
    if (command.imageUrl !== undefined) item.imageUrl = command.imageUrl;
    if (command.category !== undefined) item.category = command.category;
    if (command.unit !== undefined) item.unit = command.unit;
    if (command.variants) item.variants = command.variants as any;
    if (command.modifiers) item.modifiers = command.modifiers as any;
    if (command.attributes) item.attributes = command.attributes;
    if (command.laborCost !== undefined) item.laborCost = command.laborCost;
    item.retailPrice = retailPrice;
    item.cost = costPrice;
    if (command.stockQuantity !== undefined) item.stockQuantity = command.stockQuantity;
    item.reorderLevel = command.reorderLevel ?? item.reorderLevel ?? 0;
    item.reorderQuantity = command.reorderQuantity ?? item.reorderQuantity ?? 0;
    item.updatedAt = new Date();

    const saved = await this.inventoryRepository.save(item);

    // 2.5 Update Product Materials (Recipe)
    if (command.productMaterials) {
      // Delete existing
      await this.productMaterialRepository.deleteByProductId(saved.id);

      // Add new
      for (const pmDto of command.productMaterials) {
        const materialItem = await this.inventoryRepository.findById(
          pmDto.materialId,
        );
        if (materialItem) {
          const productMaterial = new ProductMaterial();
          productMaterial.product = saved;
          productMaterial.material = materialItem;
          productMaterial.quantity = pmDto.quantity;
          await this.productMaterialRepository.save(productMaterial);
        }
      }
    }

    // 3. Handle Stock Update (assume Default Warehouse for manual edit)
    if (oldStock !== saved.stockQuantity) {
      const defaultWarehouse =
        await this.warehouseService.getDefaultWarehouse();
      let productStock =
        await this.productStockRepository.findByProductAndWarehouse(
          saved.id,
          defaultWarehouse.id,
        );

      if (!productStock) {
        productStock = new ProductStock();
        productStock.product = saved;
        productStock.warehouse = defaultWarehouse;
        productStock.quantity = 0; // Start from 0 if missing
      }

      const stockDiff = saved.stockQuantity - oldStock;
      const oldWarehouseStock = productStock.quantity;
      productStock.quantity += stockDiff;
      await this.productStockRepository.save(productStock);

      await this.stockTransactionService.logTransaction(
        saved,
        StockTransactionType.ADJUSTMENT,
        Math.abs(stockDiff),
        oldWarehouseStock,
        productStock.quantity,
        'Manual Update',
        undefined,
        defaultWarehouse.id,
      );
    }

    return InventoryItemResponse.fromDomain(saved);
  }

  async deleteItem(id: string): Promise<void> {
    const item = await this.inventoryRepository.findById(id);
    if (!item) {
      throw new NotFoundException(`Inventory item with ID ${id} not found`);
    }
    await this.inventoryRepository.delete(id);
  }

  async updatePricing(): Promise<void> {
    console.log('Bulk pricing update triggered (placeholder)');
  }

  async adjustStock(
    id: string,
    quantity: number,
    type: StockTransactionType,
    reason: string,
    warehouseId?: string,
  ): Promise<InventoryItemResponse> {
    const item = await this.inventoryRepository.findById(id);
    if (!item) {
      throw new NotFoundException(`Inventory item with ID ${id} not found`);
    }

    // Determine Warehouse
    let warehouse;
    if (warehouseId) {
      warehouse = await this.warehouseService.getWarehouse(warehouseId);
    } else {
      warehouse = await this.warehouseService.getDefaultWarehouse();
    }

    // Get ProductStock
    let productStock =
      await this.productStockRepository.findByProductAndWarehouse(
        id,
        warehouse.id,
      );
    if (!productStock) {
      productStock = new ProductStock();
      productStock.product = item;
      productStock.warehouse = warehouse;
      productStock.quantity = 0;
    }

    const prevStock = productStock.quantity;
    let newStock = prevStock;

    if (type === StockTransactionType.IN) {
      newStock += quantity;
    } else if (type === StockTransactionType.OUT) {
      if (prevStock < quantity) {
        throw new BadRequestException('Insufficient stock in warehouse');
      }
      newStock -= quantity;
    } else if (type === StockTransactionType.ADJUSTMENT) {
      newStock += quantity;
      if (newStock < 0)
        throw new BadRequestException('Stock cannot be negative');
    } else if (type === StockTransactionType.SET) {
      newStock = quantity;
      if (newStock < 0)
        throw new BadRequestException('Stock cannot be negative');
    }

    // Update ProductStock
    productStock.quantity = newStock;
    await this.productStockRepository.save(productStock);

    // Update Global Inventory Item Stock
    const diff = newStock - prevStock;
    item.stockQuantity += diff;
    const saved = await this.inventoryRepository.save(item);

    // Calculate effective change amount for logging
    const changeAmount =
      type === StockTransactionType.SET ? Math.abs(diff) : Math.abs(quantity);

    // Log Transaction
    await this.stockTransactionService.logTransaction(
      saved,
      type,
      changeAmount,
      prevStock,
      newStock,
      reason,
      undefined,
      warehouse.id,
    );

    return InventoryItemResponse.fromDomain(saved);
  }

  async getStockLevels(id: string): Promise<any[]> {
    const stocks = await this.productStockRepository.findByProduct(id);
    return stocks.map((stock) => ({
      warehouseId: stock.warehouse.id,
      warehouseName: stock.warehouse.name,
      quantity: stock.quantity,
    }));
  }

  async getWarehouseStats(warehouseId: string): Promise<{
    totalItems: number;
    totalQuantity: number;
    totalValue: number;
    totalCost: number;
  }> {
    return this.inventoryRepository.getWarehouseStats(warehouseId);
  }
}
