import { DataSource } from 'typeorm';
import { InventoryItem } from '../domain/model/inventory-item.model';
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
import { TelegramNotificationService } from '../infrastructure/notification/telegram-notification.service';
import { ConfigService } from '@nestjs/config';
import * as dotenv from 'dotenv';

dotenv.config();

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

  const configService = new ConfigService();
  const notificationService = new TelegramNotificationService(configService);

  // Setup Services
  const stockTransactionService = new StockTransactionServiceImpl(
    stockTransactionRepo,
    warehouseRepo,
    notificationService,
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
  const camboSet = await dataSource
    .getRepository(InventoryItem)
    .findOneBy({ sku: 'SET-CAMBO-001' });
  const coffee = await dataSource
    .getRepository(InventoryItem)
    .findOneBy({ sku: 'COFFEE-001' });
  const muffin = await dataSource
    .getRepository(InventoryItem)
    .findOneBy({ sku: 'MUFFIN-001' });
  const warehouse = await dataSource
    .getRepository(Warehouse)
    .findOneBy({ isDefault: true });

  if (!camboSet || !coffee || !muffin || !warehouse) {
    console.error('Missing seed data! Ensure you have run seed scripts.');
    process.exit(1);
  }

  // Capture initial stock
  const coffeeStockStart = await dataSource
    .getRepository(ProductStock)
    .findOneBy({ product: { id: coffee.id }, warehouse: { id: warehouse.id } });
  const muffinStockStart = await dataSource
    .getRepository(ProductStock)
    .findOneBy({ product: { id: muffin.id }, warehouse: { id: warehouse.id } });

  console.log(
    `Initial Stock - Coffee: ${coffeeStockStart?.quantity}, Muffin: ${muffinStockStart?.quantity}`,
  );

  // 2. Place Order
  const command = new CreateOrderCommand();
  command.items = [{ productId: camboSet.id, quantity: 1 }];
  command.paymentMethod = 'CASH';
  command.warehouseId = warehouse.id;

  console.log('Placing order for 1 Cambo Men Set...');
  const order = await orderService.createOrder(command);

  // 3. Verify Stock Deduction
  const coffeeStockEnd = await dataSource
    .getRepository(ProductStock)
    .findOneBy({ product: { id: coffee.id }, warehouse: { id: warehouse.id } });
  const muffinStockEnd = await dataSource
    .getRepository(ProductStock)
    .findOneBy({ product: { id: muffin.id }, warehouse: { id: warehouse.id } });

  console.log(
    `Final Stock - Coffee: ${coffeeStockEnd?.quantity}, Muffin: ${muffinStockEnd?.quantity}`,
  );

  const coffeeDiff =
    (coffeeStockStart?.quantity || 0) - (coffeeStockEnd?.quantity || 0);
  const muffinDiff =
    (muffinStockStart?.quantity || 0) - (muffinStockEnd?.quantity || 0);

  console.log(`Stock Change - Coffee: ${coffeeDiff}, Muffin: ${muffinDiff}`);

  if (coffeeDiff === 1 && muffinDiff === 3) {
    console.log('SUCCESS: Stock deducted correctly for recipe!');
    console.log('Check your Telegram for the notification!');
  } else {
    console.error('FAILED: Stock deduction incorrect.');
  }

  await dataSource.destroy();
}

runTest().catch(console.error);
