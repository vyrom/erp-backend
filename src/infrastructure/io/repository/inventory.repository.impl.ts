import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike } from 'typeorm';
import { InventoryItem } from '../../../domain/model/inventory-item.model';
import { ProductStock } from '../../../domain/model/product-stock.model';
import { InventoryRepository } from '../../../domain/adapter/repository/inventory.repository';

@Injectable()
export class InventoryRepositoryImpl implements InventoryRepository {
  constructor(
    @InjectRepository(InventoryItem)
    private readonly repository: Repository<InventoryItem>,
  ) {}

  async save(item: InventoryItem): Promise<InventoryItem> {
    return this.repository.save(item);
  }

  async findById(id: string): Promise<InventoryItem | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['productMaterials', 'productMaterials.material'],
    });
  }

  async findBySku(sku: string): Promise<InventoryItem | null> {
    return this.repository.findOne({ where: { sku } });
  }

  async findAll(
    offset: number = 0,
    limit: number = 10,
    search?: string,
    type?: string,
    category?: string,
  ): Promise<{ items: InventoryItem[]; total: number }> {
    const query = this.repository
      .createQueryBuilder('item')
      .skip(offset)
      .take(limit)
      .orderBy('item.createdAt', 'DESC');

    if (search) {
      query.andWhere('(item.name ILIKE :search OR item.sku ILIKE :search)', {
        search: `%${search}%`,
      });
    }

    if (type) {
      query.andWhere('item.type = :type', { type });
    }

    if (category) {
      query.andWhere('item.category = :category', { category });
    }

    const [items, total] = await query.getManyAndCount();
    return { items, total };
  }

  async findAllWithWarehouseStock(
    warehouseId: string,
    offset: number = 0,
    limit: number = 10,
    search?: string,
    type?: string,
    category?: string,
  ): Promise<{
    items: InventoryItem[];
    total: number;
    stocks: Map<string, number>;
  }> {
    const query = this.repository
      .createQueryBuilder('item')
      .skip(offset)
      .take(limit)
      .orderBy('item.createdAt', 'DESC');

    if (search) {
      query.andWhere('(item.name ILIKE :search OR item.sku ILIKE :search)', {
        search: `%${search}%`,
      });
    }

    if (type) {
      query.andWhere('item.type = :type', { type });
    }

    if (category) {
      query.andWhere('item.category = :category', { category });
    }

    const items = await query.getMany();
    const total = await query.getCount();

    const stocksMap = new Map<string, number>();

    if (items.length > 0) {
      const itemIds = items.map((i) => i.id);
      const stocks = await this.repository.manager.query(
        `SELECT product_id, quantity FROM product_stocks WHERE warehouse_id = $1 AND product_id = ANY($2)`,
        [warehouseId, itemIds],
      );
      stocks.forEach((s: any) => stocksMap.set(s.product_id, s.quantity));
    }

    return { items, total, stocks: stocksMap };
  }

  async getWarehouseStats(warehouseId: string): Promise<{
    totalItems: number;
    totalQuantity: number;
    totalValue: number;
    totalCost: number;
  }> {
    const { totalItems, totalQuantity, totalValue, totalCost } =
      await this.repository.manager
        .createQueryBuilder(ProductStock, 'stock')
        .leftJoin('stock.product', 'item')
        .where('stock.warehouse_id = :warehouseId', { warehouseId })
        .andWhere('stock.quantity > 0')
        .select('COUNT(stock.id)', 'totalItems')
        .addSelect('SUM(stock.quantity)', 'totalQuantity')
        .addSelect('SUM(stock.quantity * item.retailPrice)', 'totalValue')
        .addSelect('SUM(stock.quantity * item.cost)', 'totalCost')
        .getRawOne();

    return {
      totalItems: Number(totalItems || 0),
      totalQuantity: Number(totalQuantity || 0),
      totalValue: Number(totalValue || 0),
      totalCost: Number(totalCost || 0),
    };
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
