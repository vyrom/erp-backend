import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { OrderService } from '../order.service';
import { OrderRepository } from '../../adapter/repository/order.repository';
import { InventoryRepository } from '../../adapter/repository/inventory.repository';
import { ProductStockRepository } from '../../adapter/repository/product-stock.repository';
import { ProductMaterialRepository } from '../../adapter/repository/product-material.repository';
import { ModifierRepository } from '../../adapter/repository/modifier.repository';
import { CreateOrderCommand } from '../../../dto/command/create-order.command';
import {
  Order,
  OrderStatus,
  OrderItem,
  PaymentMethod,
} from '../../model/order.model';
import { StockTransactionService } from '../stock-transaction.service';
import { WarehouseService } from '../warehouse.service';
import { CustomerService } from '../customer.service';
import { NotificationService } from '../notification.service';
import { StockTransactionType } from '../../model/stock-transaction.model';
import { ProductStock } from '../../model/product-stock.model';
import { ModifierAction } from '../../model/modifier.model';

@Injectable()
export class OrderServiceImpl implements OrderService {
  constructor(
    @Inject('OrderRepository')
    private readonly orderRepository: OrderRepository,
    @Inject('InventoryRepository')
    private readonly inventoryRepository: InventoryRepository,
    @Inject('StockTransactionService')
    private readonly stockTransactionService: StockTransactionService,
    @Inject('IProductStockRepository')
    private readonly productStockRepository: ProductStockRepository,
    @Inject('ProductMaterialRepository')
    private readonly productMaterialRepository: ProductMaterialRepository,
    @Inject('ModifierRepository')
    private readonly modifierRepository: ModifierRepository,
    @Inject('WarehouseService')
    private readonly warehouseService: WarehouseService,
    @Inject('CustomerService')
    private readonly customerService: CustomerService,
    @Inject('NotificationService')
    private readonly notificationService: NotificationService,
  ) {}

  async createOrder(command: CreateOrderCommand): Promise<Order> {
    const order = new Order();
    // Default status logic moved to end
    // Map payment method, default to CASH if not provided or invalid
    order.paymentMethod = Object.values(PaymentMethod).includes(
      command.paymentMethod as PaymentMethod,
    )
      ? (command.paymentMethod as PaymentMethod)
      : PaymentMethod.CASH;

    order.items = [];
    let totalAmount = 0;

    // Use specific warehouse if provided, otherwise Default Warehouse
    let warehouse;
    if (command.warehouseId) {
      warehouse = await this.warehouseService.getWarehouse(command.warehouseId);
      if (!warehouse) {
        throw new NotFoundException(
          `Warehouse with ID ${command.warehouseId} not found`,
        );
      }
    } else {
      warehouse = await this.warehouseService.getDefaultWarehouse();
    }
    order.warehouse = warehouse;

    // Set Customer if provided
    if (command.customerId) {
      const customer = await this.customerService.getCustomer(
        command.customerId,
      );
      order.customer = customer;
    }

    // Step 1: Validation & Preparation
    const stockUpdates: {
      productStock: ProductStock;
      quantity: number;
      newStock: number;
      product: any;
      isMaterial?: boolean;
    }[] = [];
    const orderItems: OrderItem[] = [];

    // Map to track cumulative stock usage in this transaction to prevent over-selling
    // Key: ProductStock.id, Value: Deducted Quantity
    const tempStockDeductions = new Map<string, number>();

    for (const itemDto of command.items) {
      const product = await this.inventoryRepository.findById(
        itemDto.productId,
      );
      if (!product) {
        throw new NotFoundException(
          `Product with ID ${itemDto.productId} not found`,
        );
      }

      // Check for Recipes (Ingredients)
      const materials = await this.productMaterialRepository.findByProductId(
        product.id,
      );

      if (materials.length > 0) {
        // Made-to-Order: Deduct Ingredients

        // 1. Calculate Base Requirements from BOM
        const requiredIngredients = new Map<
          string,
          { ingredient: any; quantity: number }
        >();
        for (const mat of materials) {
          requiredIngredients.set(mat.material.id, {
            ingredient: mat.material,
            quantity: mat.quantity * itemDto.quantity,
          });
        }

        // 2. Apply Modifiers
        if (itemDto.selectedModifiers && itemDto.selectedModifiers.length > 0) {
          for (const modDto of itemDto.selectedModifiers) {
            const modifier = await this.modifierRepository.findByName(
              modDto.name,
            );
            if (modifier && modifier.material) {
              const current = requiredIngredients.get(modifier.material.id);
              const modifierQty = modifier.quantity * itemDto.quantity;

              if (modifier.action === ModifierAction.ADD) {
                if (current) {
                  current.quantity += modifierQty;
                } else {
                  requiredIngredients.set(modifier.material.id, {
                    ingredient: modifier.material,
                    quantity: modifierQty,
                  });
                }
              } else if (modifier.action === ModifierAction.REMOVE) {
                if (current) {
                  // If modifier quantity is 0, assume it means "Remove All"
                  if (modifier.quantity === 0) {
                    current.quantity = 0;
                  } else {
                    current.quantity = Math.max(
                      0,
                      current.quantity - modifierQty,
                    );
                  }
                }
              }
            }
          }
        }

        // 3. Deduct Stock
        for (const [materialId, req] of requiredIngredients) {
          if (req.quantity <= 0) continue;

          const ingredient = req.ingredient;
          const requiredQty = req.quantity;

          let ingredientStock =
            await this.productStockRepository.findByProductAndWarehouse(
              ingredient.id,
              warehouse.id,
            );

          // Init stock if missing (assuming 0)
          if (!ingredientStock) {
            ingredientStock = new ProductStock();
            ingredientStock.product = ingredient;
            ingredientStock.warehouse = warehouse;
            ingredientStock.quantity = 0;
          }

          const currentDeduction =
            tempStockDeductions.get(ingredientStock.id || 'temp') || 0;
          const available = ingredientStock.quantity;

          if (available - currentDeduction < requiredQty) {
            throw new BadRequestException(
              `Insufficient stock for ingredient ${ingredient.name} (required for ${product.name}). Available: ${available - currentDeduction}, Required: ${requiredQty}`,
            );
          }

          // Record deduction
          if (ingredientStock.id) {
            tempStockDeductions.set(
              ingredientStock.id,
              currentDeduction + requiredQty,
            );
          }

          // Check if we already have an update pending for this stock item
          const existingUpdate = stockUpdates.find(
            (u) => u.productStock.id === ingredientStock.id,
          );
          if (existingUpdate) {
            existingUpdate.quantity += requiredQty;
            existingUpdate.newStock -= requiredQty;
          } else {
            stockUpdates.push({
              productStock: ingredientStock,
              quantity: requiredQty,
              newStock: available - requiredQty,
              product: ingredient,
              isMaterial: true,
            });
          }
        }
      } else {
        // Pre-Made: Deduct Product Stock
        let productStock =
          await this.productStockRepository.findByProductAndWarehouse(
            product.id,
            warehouse.id,
          );

        // Migration Logic: If no stock record, but global stock exists, assume it belongs to Default Warehouse
        // Only apply this logic if we are using the Default Warehouse
        if (!productStock) {
          const defaultWarehouse =
            await this.warehouseService.getDefaultWarehouse();
          if (warehouse.id === defaultWarehouse.id) {
            productStock = new ProductStock();
            productStock.product = product;
            productStock.warehouse = warehouse;
            productStock.quantity = product.stockQuantity; // Assume all global stock is here
            await this.productStockRepository.save(productStock);
          } else {
            // For non-default warehouse, if no record, stock is 0
            productStock = new ProductStock();
            productStock.product = product;
            productStock.warehouse = warehouse;
            productStock.quantity = 0;
            await this.productStockRepository.save(productStock);
          }
        }

        const currentDeduction = tempStockDeductions.get(productStock.id) || 0;

        if (productStock.quantity - currentDeduction < itemDto.quantity) {
          throw new BadRequestException(
            `Insufficient stock for product ${product.name}. Available: ${productStock.quantity - currentDeduction}, Requested: ${itemDto.quantity}`,
          );
        }

        // Record deduction
        tempStockDeductions.set(
          productStock.id,
          currentDeduction + itemDto.quantity,
        );

        const existingUpdate = stockUpdates.find(
          (u) => u.productStock.id === productStock.id,
        );
        if (existingUpdate) {
          existingUpdate.quantity += itemDto.quantity;
          existingUpdate.newStock -= itemDto.quantity;
        } else {
          stockUpdates.push({
            productStock,
            quantity: itemDto.quantity,
            newStock: productStock.quantity - itemDto.quantity,
            product,
          });
        }
      }

      const orderItem = new OrderItem();
      orderItem.product = product;
      orderItem.quantity = itemDto.quantity;

      // Calculate Price with Variants and Modifiers
      let unitPrice = product.retailPrice;

      if (itemDto.selectedVariant) {
        unitPrice = itemDto.selectedVariant.price;
        orderItem.selectedVariant = itemDto.selectedVariant;
      }

      if (itemDto.selectedModifiers && itemDto.selectedModifiers.length > 0) {
        for (const mod of itemDto.selectedModifiers) {
          unitPrice += mod.price;
        }
        orderItem.selectedModifiers = itemDto.selectedModifiers;
      }

      orderItem.unitPrice = unitPrice;
      orderItem.subtotal = unitPrice * itemDto.quantity;

      totalAmount += orderItem.subtotal;
      orderItems.push(orderItem);
    }

    order.items = orderItems;

    // Calculate Financials
    order.subTotal = totalAmount;

    // Apply Discount
    order.discountAmount = command.discountAmount || 0;
    order.discountReason = command.discountReason;

    let taxableAmount = order.subTotal - order.discountAmount;
    if (taxableAmount < 0) taxableAmount = 0;

    // Apply Tax
    order.taxRate = command.taxRate || 0;
    order.taxAmount = taxableAmount * (order.taxRate / 100);

    // Apply Voucher
    order.voucherCode = command.voucherCode;
    order.voucherAmount = command.voucherAmount || 0;

    // Final Total
    order.totalAmount = taxableAmount + order.taxAmount - order.voucherAmount;
    if (order.totalAmount < 0) order.totalAmount = 0;

    order.amountPaid =
      command.amountPaid !== undefined ? command.amountPaid : order.totalAmount;

    if (order.amountPaid >= order.totalAmount) {
      order.status = OrderStatus.COMPLETED;
    } else {
      order.status = OrderStatus.PENDING;
    }

    const savedOrder = await this.orderRepository.save(order);

    // Step 2: Execute Stock Updates & Logging
    for (const update of stockUpdates) {
      const { productStock, quantity, newStock, product, isMaterial } = update;
      const oldStock = productStock.quantity;

      // Update ProductStock
      productStock.quantity = newStock;
      await this.productStockRepository.save(productStock);

      // Update Global Inventory Stock (cache)
      product.stockQuantity -= quantity; // Simple subtraction for total
      await this.inventoryRepository.save(product);

      await this.stockTransactionService.logTransaction(
        product,
        StockTransactionType.OUT,
        quantity,
        oldStock,
        newStock,
        isMaterial ? `Used in Order ${savedOrder.id}` : 'Order Sale',
        savedOrder.id,
        warehouse.id,
      );
    }

    // Send Notification if Completed (Fire and Forget)
    if (savedOrder.status === OrderStatus.COMPLETED) {
      this.notificationService.sendOrderNotification(savedOrder);
    }

    return savedOrder;
  }

  async addPayment(id: string, amount: number, method: string): Promise<Order> {
    const order = await this.getOrder(id);

    // Update amount paid
    // Ensure we handle strings if they come from JSON
    const currentPaid = Number(order.amountPaid) || 0;
    const newPayment = Number(amount);

    order.amountPaid = currentPaid + newPayment;

    // Update payment method to the latest one used
    if (Object.values(PaymentMethod).includes(method as PaymentMethod)) {
      order.paymentMethod = method as PaymentMethod;
    }

    // Check if fully paid
    const wasCompleted = order.status === OrderStatus.COMPLETED;
    if (order.amountPaid >= Number(order.totalAmount)) {
      order.status = OrderStatus.COMPLETED;
    }

    const savedOrder = await this.orderRepository.save(order);

    if (!wasCompleted && savedOrder.status === OrderStatus.COMPLETED) {
      this.notificationService.sendOrderNotification(savedOrder);
    }

    return savedOrder;
  }

  async returnOrder(id: string): Promise<Order> {
    const order = await this.getOrder(id);

    if (order.status === OrderStatus.RETURNED) {
      throw new BadRequestException(`Order ${id} is already returned`);
    }

    if (order.status !== OrderStatus.COMPLETED) {
      throw new BadRequestException(
        `Only completed orders can be returned. Current status: ${order.status}`,
      );
    }

    // Use Default Warehouse for returns
    const defaultWarehouse = await this.warehouseService.getDefaultWarehouse();

    // Return stock
    for (const item of order.items) {
      const product = await this.inventoryRepository.findById(item.product.id);
      if (product) {
        // Update ProductStock
        let productStock =
          await this.productStockRepository.findByProductAndWarehouse(
            product.id,
            defaultWarehouse.id,
          );
        if (!productStock) {
          productStock = new ProductStock();
          productStock.product = product;
          productStock.warehouse = defaultWarehouse;
          productStock.quantity = 0;
        }

        const oldStock = productStock.quantity;
        productStock.quantity += item.quantity;
        await this.productStockRepository.save(productStock);

        // Update Global Inventory Stock
        product.stockQuantity += item.quantity;
        await this.inventoryRepository.save(product);

        await this.stockTransactionService.logTransaction(
          product,
          StockTransactionType.IN,
          item.quantity,
          oldStock,
          productStock.quantity,
          'Order Return',
          order.id,
          defaultWarehouse.id,
        );
      }
    }

    order.status = OrderStatus.RETURNED;
    return this.orderRepository.save(order);
  }

  async getAllOrders(): Promise<Order[]> {
    return this.orderRepository.findAll();
  }

  async getOrder(id: string): Promise<Order> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    return order;
  }

  async getSalesReport(
    period: 'daily' | 'weekly' | 'monthly' | 'yearly',
  ): Promise<any> {
    const now = new Date();
    let startDate = new Date();

    switch (period) {
      case 'daily':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'weekly':
        const day = startDate.getDay();
        const diff = startDate.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Monday start
        startDate.setDate(diff);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    const orders = await this.orderRepository.getSalesReport(startDate, now);

    let totalRevenue = 0;
    let totalCost = 0;
    const items = [];

    for (const order of orders) {
      totalRevenue += Number(order.totalAmount);

      for (const item of order.items) {
        // Calculate cost: item.product.cost + modifiers costs if applicable
        // Note: Currently we assume item.product.cost is the base cost
        const itemCost = (Number(item.product?.cost) || 0) * item.quantity;
        totalCost += itemCost;

        items.push({
          orderId: order.id,
          date: order.createdAt,
          productName: item.product?.name,
          quantity: item.quantity,
          price: Number(item.unitPrice),
          cost: Number(item.product?.cost) || 0,
          subtotal: Number(item.subtotal),
          profit: Number(item.subtotal) - itemCost,
        });
      }
    }

    return {
      period,
      startDate,
      endDate: now,
      summary: {
        totalOrders: orders.length,
        totalRevenue,
        totalCost,
        totalIncome: totalRevenue - totalCost,
        profitMargin:
          totalRevenue > 0
            ? ((totalRevenue - totalCost) / totalRevenue) * 100
            : 0,
      },
      items,
    };
  }
}
