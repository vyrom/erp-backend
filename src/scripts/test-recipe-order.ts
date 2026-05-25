import { DataSource } from 'typeorm';
import { InventoryItem, ItemType } from '../domain/model/inventory-item.model';
import { Warehouse } from '../domain/model/warehouse.model';
import { Branch } from '../domain/model/branch.model';
import { ProductStock } from '../domain/model/product-stock.model';
import { Customer } from '../domain/model/customer.model';
import { Order, OrderItem } from '../domain/model/order.model';
import { StockTransaction } from '../domain/model/stock-transaction.model';
import { Supplier } from '../domain/model/supplier.model';
import { PurchaseOrder } from '../domain/model/purchase-order.model';
import { PurchaseOrderItem } from '../domain/model/purchase-order-item.model';
import { ProductMaterial } from '../domain/model/product-material.model';
import { Modifier } from '../domain/model/modifier.model';
import { Test } from '@nestjs/testing';
import { OrderServiceImpl } from '../domain/service/impl/order.service.impl';
import { InventoryRepositoryImpl } from '../infrastructure/io/repository/inventory.repository.impl';
import { OrderRepositoryImpl } from '../infrastructure/io/repository/order.repository.impl';
import { StockTransactionServiceImpl } from '../domain/service/impl/stock-transaction.service.impl';
import { WarehouseServiceImpl } from '../domain/service/impl/warehouse.service.impl';
import { CustomerServiceImpl } from '../domain/service/impl/customer.service.impl';
import { ProductStockRepositoryImpl } from '../infrastructure/io/repository/product-stock.repository.impl';
import { ProductMaterialRepositoryImpl } from '../infrastructure/io/repository/product-material.repository.impl';
import { ModifierRepositoryImpl } from '../infrastructure/io/repository/modifier.repository.impl';
import { StockTransactionRepositoryImpl } from '../infrastructure/io/repository/stock-transaction.repository.impl';
import { WarehouseRepositoryImpl } from '../infrastructure/io/repository/warehouse.repository.impl';
import { CustomerRepositoryImpl } from '../infrastructure/io/repository/customer.repository.impl';
import { BranchRepositoryImpl } from '../infrastructure/io/repository/branch.repository.impl';
import { CreateOrderCommand } from '../dto/command/create-order.command';
import { ConfigModule } from '@nestjs/config';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5437'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'erp_dev',
  entities: [
    InventoryItem,
    Warehouse,
    Branch,
    ProductStock,
    Customer,
    Order,
    OrderItem,
    StockTransaction,
    Supplier,
    PurchaseOrder,
    PurchaseOrderItem,
    ProductMaterial,
    Modifier,
  ],
  synchronize: false,
});

async function runTest() {
  console.log('Initializing Data Source...');
  await dataSource.initialize();

  // Setup Repositories
  const orderRepo = new OrderRepositoryImpl(dataSource);
  const inventoryRepo = new InventoryRepositoryImpl(
    dataSource.getRepository(InventoryItem),
  );
  const stockTransactionRepo = new StockTransactionRepositoryImpl(
    dataSource.getRepository(StockTransaction),
  );
  const productStockRepo = new ProductStockRepositoryImpl(
    dataSource.getRepository(ProductStock),
  );
  const warehouseRepo = new WarehouseRepositoryImpl(
    dataSource.getRepository(Warehouse),
  );
  const branchRepo = new BranchRepositoryImpl(dataSource.getRepository(Branch));
  const customerRepo = new CustomerRepositoryImpl(dataSource);
  const productMaterialRepo = new ProductMaterialRepositoryImpl(dataSource);
  const modifierRepo = new ModifierRepositoryImpl(dataSource);

  const notificationService = {
    sendOrderNotification: async (order: any) =>
      console.log(`[Mock Notification] Order ${order.id} completed`),
    sendLowStockNotification: async (
      product: any,
      warehouse: any,
      quantity: number,
    ) =>
      console.log(
        `[Mock Low Stock] ${product.name} in ${
          warehouse ? warehouse.name : 'Unknown'
        } is at ${quantity}`,
      ),
  };

  const stockTransactionService = new StockTransactionServiceImpl(
    stockTransactionRepo,
    warehouseRepo,
    notificationService as any,
  );
  const warehouseService = new WarehouseServiceImpl(warehouseRepo, branchRepo);
  const customerService = new CustomerServiceImpl(customerRepo);

  const orderService = new OrderServiceImpl(
    orderRepo,
    inventoryRepo,
    stockTransactionService,
    productStockRepo,
    productMaterialRepo,
    modifierRepo,
    warehouseService,
    customerService,
    notificationService,
  );

  // 1. Get Data
  const latte = await dataSource
    .getRepository(InventoryItem)
    .findOneBy({ sku: 'DRINK-LAT-001' });
  const milk = await dataSource
    .getRepository(InventoryItem)
    .findOneBy({ sku: 'MAT-MILK-001' });
  const beans = await dataSource
    .getRepository(InventoryItem)
    .findOneBy({ sku: 'MAT-BEAN-001' });
  const warehouse = await dataSource
    .getRepository(Warehouse)
    .findOneBy({ name: 'Main Cafe' });

  if (!latte || !milk || !beans || !warehouse) {
    console.error('Missing seed data!');
    process.exit(1);
  }

  // 2. Check Initial Stock
  const getStock = async (itemId: string) => {
    const stock = await productStockRepo.findByProductAndWarehouse(
      itemId,
      warehouse.id,
    );
    return stock ? Number(stock.quantity) : 0;
  };

  const initialMilk = await getStock(milk.id);
  const initialBeans = await getStock(beans.id);

  console.log(`Initial Stock - Milk: ${initialMilk}, Beans: ${initialBeans}`);
  console.log(
    `Reorder Levels - Milk: ${milk.reorderLevel ?? 0}, Beans: ${
      beans.reorderLevel ?? 0
    }`,
  );

  // 3. Create Order
  console.log('Creating Order for 2 Lattes...');
  const command: CreateOrderCommand = {
    items: [{ productId: latte.id, quantity: 2 }],
    warehouseId: warehouse.id,
    paymentMethod: 'CASH',
  };

  try {
    const order = await orderService.createOrder(command);
    console.log(`Order Created: ${order.id}`);
  } catch (e) {
    console.error('Error creating order:', e);
    process.exit(1);
  }

  // 4. Check Final Stock
  const finalMilk = await getStock(milk.id);
  const finalBeans = await getStock(beans.id);

  console.log(`Final Stock - Milk: ${finalMilk}, Beans: ${finalBeans}`);
  console.log(
    `Final vs Reorder - Milk: ${finalMilk}/${
      milk.reorderLevel ?? 0
    }, Beans: ${finalBeans}/${beans.reorderLevel ?? 0}`,
  );

  // 5. Verify Logic
  // Recipe for 1 Latte: 0.2L Milk, 0.018kg Beans
  // For 2 Lattes: 0.4L Milk, 0.036kg Beans
  const expectedMilk = initialMilk - 0.4;
  const expectedBeans = initialBeans - 0.036;

  // Use epsilon for float comparison
  const closeEnough = (a: number, b: number) => Math.abs(a - b) < 0.0001;

  if (
    closeEnough(finalMilk, expectedMilk) &&
    closeEnough(finalBeans, expectedBeans)
  ) {
    console.log('SUCCESS: Stock deducted correctly based on recipe!');
  } else {
    console.error(`FAILURE: Expected Milk: ${expectedMilk}, Got: ${finalMilk}`);
    console.error(
      `FAILURE: Expected Beans: ${expectedBeans}, Got: ${finalBeans}`,
    );
  }

  process.exit(0);
}

runTest();
