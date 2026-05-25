import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PurchaseOrderService } from '../purchase-order.service';
import { PurchaseOrderRepository } from '../../adapter/repository/purchase-order.repository';
import { CreatePurchaseOrderCommand } from '../../../dto/command/create-purchase-order.command';
import { UpdatePurchaseStatusCommand } from '../../../dto/command/update-purchase-status.command';
import {
  PurchaseOrder,
  PurchaseOrderStatus,
  PaymentStatus,
} from '../../model/purchase-order.model';
import { PurchaseOrderItem } from '../../model/purchase-order-item.model';
import { SupplierRepository } from '../../adapter/repository/supplier.repository';
import { WarehouseService } from '../warehouse.service';
import { InventoryRepository } from '../../adapter/repository/inventory.repository';
import { ProductStockRepository } from '../../adapter/repository/product-stock.repository';
import { StockTransactionService } from '../stock-transaction.service';
import { StockTransactionType } from '../../model/stock-transaction.model';
import { ProductStock } from '../../model/product-stock.model';

@Injectable()
export class PurchaseOrderServiceImpl implements PurchaseOrderService {
  constructor(
    @Inject('PurchaseOrderRepository')
    private readonly poRepository: PurchaseOrderRepository,
    @Inject('SupplierRepository')
    private readonly supplierRepository: SupplierRepository,
    @Inject('InventoryRepository')
    private readonly inventoryRepository: InventoryRepository,
    @Inject('IProductStockRepository')
    private readonly productStockRepository: ProductStockRepository,
    @Inject('StockTransactionService')
    private readonly stockTransactionService: StockTransactionService,
    @Inject('WarehouseService')
    private readonly warehouseService: WarehouseService,
  ) {}

  async createPurchaseOrder(
    command: CreatePurchaseOrderCommand,
  ): Promise<PurchaseOrder> {
    const supplier = await this.supplierRepository.findById(command.supplierId);
    if (!supplier) {
      throw new NotFoundException(
        `Supplier with ID ${command.supplierId} not found`,
      );
    }

    const warehouse = await this.warehouseService.getWarehouse(
      command.warehouseId,
    );
    if (!warehouse) {
      throw new NotFoundException(
        `Warehouse with ID ${command.warehouseId} not found`,
      );
    }

    const po = new PurchaseOrder();
    po.supplier = supplier;
    po.warehouse = warehouse;
    po.items = [];
    po.status = PurchaseOrderStatus.PENDING;
    po.notes = command.notes;

    let totalAmount = 0;

    for (const itemDto of command.items) {
      const product = await this.inventoryRepository.findById(
        itemDto.productId,
      );
      if (!product) {
        throw new NotFoundException(
          `Product with ID ${itemDto.productId} not found`,
        );
      }

      const item = new PurchaseOrderItem();
      item.product = product;
      item.quantity = itemDto.quantity;
      item.unitCost = itemDto.unitCost;
      item.totalCost = itemDto.quantity * itemDto.unitCost;

      po.items.push(item);
      totalAmount += item.totalCost;
    }

    po.totalAmount = totalAmount;
    po.amountPaid = command.amountPaid || 0;

    if (po.amountPaid >= totalAmount && totalAmount > 0) {
      po.paymentStatus = PaymentStatus.PAID;
    } else if (po.amountPaid > 0) {
      po.paymentStatus = PaymentStatus.PARTIAL;
    } else {
      po.paymentStatus = PaymentStatus.UNPAID;
    }

    // Generate Order Number (Simple timestamp based for now)
    po.orderNumber = `PO-${Date.now()}`;

    return this.poRepository.save(po);
  }

  async getPurchaseOrder(id: string): Promise<PurchaseOrder> {
    const po = await this.poRepository.findById(id);
    if (!po) {
      throw new NotFoundException(`Purchase Order with ID ${id} not found`);
    }
    return po;
  }

  async getAllPurchaseOrders(): Promise<PurchaseOrder[]> {
    return this.poRepository.findAll();
  }

  async updateStatus(
    id: string,
    command: UpdatePurchaseStatusCommand,
  ): Promise<PurchaseOrder> {
    const po = await this.poRepository.findById(id);
    if (!po) {
      throw new NotFoundException(`Purchase Order with ID ${id} not found`);
    }

    const oldStatus = po.status;
    const newStatus = command.status;

    if (oldStatus === newStatus) {
      return po;
    }

    // Handle State Transitions
    if (
      newStatus === PurchaseOrderStatus.RECEIVED &&
      oldStatus === PurchaseOrderStatus.PENDING
    ) {
      await this.receiveStock(po);
    } else if (
      newStatus === PurchaseOrderStatus.RETURNED &&
      oldStatus === PurchaseOrderStatus.RECEIVED
    ) {
      await this.returnStock(po);
    } else if (newStatus === PurchaseOrderStatus.CANCELLED) {
      if (oldStatus === PurchaseOrderStatus.RECEIVED) {
        await this.returnStock(po); // Revert stock
      }
    }

    po.status = newStatus;
    return this.poRepository.save(po);
  }

  async addPayment(id: string, amount: number): Promise<PurchaseOrder> {
    const po = await this.poRepository.findById(id);
    if (!po) {
      throw new NotFoundException(`Purchase Order with ID ${id} not found`);
    }

    po.amountPaid = Number(po.amountPaid) + Number(amount);

    if (po.amountPaid >= po.totalAmount && po.totalAmount > 0) {
      po.paymentStatus = PaymentStatus.PAID;
    } else if (po.amountPaid > 0) {
      po.paymentStatus = PaymentStatus.PARTIAL;
    } else {
      po.paymentStatus = PaymentStatus.UNPAID;
    }

    return this.poRepository.save(po);
  }

  private async receiveStock(po: PurchaseOrder) {
    for (const item of po.items) {
      // Find or create ProductStock
      let productStock =
        await this.productStockRepository.findByProductAndWarehouse(
          item.product.id,
          po.warehouse.id,
        );
      if (!productStock) {
        productStock = new ProductStock();
        productStock.product = item.product;
        productStock.warehouse = po.warehouse;
        productStock.quantity = 0;
      }

      const oldStock = productStock.quantity;
      productStock.quantity += item.quantity;
      await this.productStockRepository.save(productStock);

      // Update global inventory
      const product = await this.inventoryRepository.findById(item.product.id);
      if (product) {
        product.stockQuantity += item.quantity;
        // Update average cost logic could go here
        await this.inventoryRepository.save(product);

        await this.stockTransactionService.logTransaction(
          product,
          StockTransactionType.IN,
          item.quantity,
          oldStock,
          productStock.quantity,
          `Purchase Received: ${po.orderNumber}`,
          po.id,
          po.warehouse.id,
        );
      }
    }
  }

  private async returnStock(po: PurchaseOrder) {
    for (const item of po.items) {
      const productStock =
        await this.productStockRepository.findByProductAndWarehouse(
          item.product.id,
          po.warehouse.id,
        );
      if (!productStock) {
        // Should not happen if it was received, but handle gracefully
        continue;
      }

      const oldStock = productStock.quantity;
      if (productStock.quantity < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock to return for product ${item.product.name}`,
        );
      }
      productStock.quantity -= item.quantity;
      await this.productStockRepository.save(productStock);

      const product = await this.inventoryRepository.findById(item.product.id);
      if (product) {
        product.stockQuantity -= item.quantity;
        await this.inventoryRepository.save(product);

        await this.stockTransactionService.logTransaction(
          product,
          StockTransactionType.OUT,
          item.quantity,
          oldStock,
          productStock.quantity,
          `Purchase Returned: ${po.orderNumber}`,
          po.id,
          po.warehouse.id,
        );
      }
    }
  }
}
