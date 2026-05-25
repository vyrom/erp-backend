import { DataSource } from 'typeorm';
import { InventoryItem, ItemType } from '../domain/model/inventory-item.model';
import { Warehouse } from '../domain/model/warehouse.model';
import { Branch } from '../domain/model/branch.model';
import { ProductStock } from '../domain/model/product-stock.model';
import { Customer } from '../domain/model/customer.model';
import {
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
} from '../domain/model/order.model';
import { StockTransaction } from '../domain/model/stock-transaction.model';
import { Supplier } from '../domain/model/supplier.model';
import { PurchaseOrder } from '../domain/model/purchase-order.model';
import { PurchaseOrderItem } from '../domain/model/purchase-order-item.model';
import { ProductMaterial } from '../domain/model/product-material.model';
import { Unit } from '../domain/model/unit.model';
import { Modifier } from '../domain/model/modifier.model';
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
    Unit,
    Modifier,
  ],
  synchronize: false,
});

async function resetAndSeed() {
  try {
    console.log('Connecting to database...');
    await dataSource.initialize();
    console.log('Connected!');

    // 1. Clear All Data (in correct order due to FK)
    console.log('Clearing all existing data...');
    const entities = [
      'order_items',
      'orders',
      'stock_transactions',
      'product_stocks',
      'product_materials',
      'modifiers',
      'purchase_order_items',
      'purchase_orders',
      'inventory_items',
      'units',
      'customers',
      'suppliers',
      'warehouses',
      'branches',
    ];

    for (const entity of entities) {
      await dataSource.query(`TRUNCATE TABLE "${entity}" CASCADE`);
    }
    console.log('Data cleared!');

    const branchRepo = dataSource.getRepository(Branch);
    const warehouseRepo = dataSource.getRepository(Warehouse);
    const itemRepo = dataSource.getRepository(InventoryItem);
    const stockRepo = dataSource.getRepository(ProductStock);
    const customerRepo = dataSource.getRepository(Customer);
    const materialRepo = dataSource.getRepository(ProductMaterial);
    const unitRepo = dataSource.getRepository(Unit);
    const orderRepo = dataSource.getRepository(Order);
    const orderItemRepo = dataSource.getRepository(OrderItem);

    // 2. Create Branch & Warehouse
    const branch = branchRepo.create({
      name: 'Coffee Central',
      location: 'Main Street',
      contact: '012-345-678',
    });
    await branchRepo.save(branch);

    const warehouse = warehouseRepo.create({
      name: 'Main Shop',
      branch,
      isDefault: true,
    });
    await warehouseRepo.save(warehouse);

    // 3. Create Units
    const unitPcs = await unitRepo.save(unitRepo.create({ name: 'pcs' }));
    const unitL = await unitRepo.save(unitRepo.create({ name: 'L' }));
    const unitKg = await unitRepo.save(unitRepo.create({ name: 'kg' }));

    // 4. Create Ingredients (Materials)
    const beans = await itemRepo.save(
      itemRepo.create({
        sku: 'MAT-BEAN',
        name: 'Coffee Beans',
        type: ItemType.MATERIAL,
        unit: 'kg',
        cost: 12.0,
        retailPrice: 0,
        laborCost: 0,
        stockQuantity: 100,
        imageUrl:
          'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=2070&auto=format&fit=crop',
        attributes: {
          category: 'Ingredient',
          origin: 'Ethiopia',
          roast: 'Medium',
        },
      }),
    );
    const milk = await itemRepo.save(
      itemRepo.create({
        sku: 'MAT-MILK',
        name: 'Fresh Milk',
        type: ItemType.MATERIAL,
        unit: 'L',
        cost: 1.5,
        retailPrice: 0,
        laborCost: 0,
        stockQuantity: 50,
        imageUrl:
          'https://images.unsplash.com/photo-1563636619-e9100293399e?q=80&w=1964&auto=format&fit=crop',
        attributes: {
          category: 'Ingredient',
          brand: 'Farm Fresh',
          isPerishable: true,
        },
      }),
    );
    const sugar = await itemRepo.save(
      itemRepo.create({
        sku: 'MAT-SUGAR',
        name: 'Sugar',
        type: ItemType.MATERIAL,
        unit: 'kg',
        cost: 0.8,
        retailPrice: 0,
        laborCost: 0,
        stockQuantity: 20,
        imageUrl:
          'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?q=80&w=2070&auto=format&fit=crop',
        attributes: { category: 'Ingredient', type: 'Cane Sugar' },
      }),
    );

    // Initialize stock records
    await stockRepo.save([
      stockRepo.create({ product: beans, warehouse, quantity: 100 }),
      stockRepo.create({ product: milk, warehouse, quantity: 50 }),
      stockRepo.create({ product: sugar, warehouse, quantity: 20 }),
    ]);

    // 5. Create Menu Items (Products)
    const espresso = await itemRepo.save(
      itemRepo.create({
        sku: 'DRINK-ESP',
        name: 'Espresso',
        type: ItemType.PRODUCT,
        unit: 'pcs',
        cost: 0.5,
        retailPrice: 2.5,
        laborCost: 0.2,
        stockQuantity: 0,
        imageUrl:
          'https://images.unsplash.com/photo-1510707577719-af7c183f1fdf?q=80&w=1974&auto=format&fit=crop',
        attributes: { category: 'Coffee', size: 'Small', caffeine: 'High' },
        variants: [
          { name: 'Single Shot', price: 2.5, sku: 'DRINK-ESP-S' },
          { name: 'Double Shot', price: 3.5, sku: 'DRINK-ESP-D' },
        ],
      }),
    );

    const latte = await itemRepo.save(
      itemRepo.create({
        sku: 'DRINK-LAT',
        name: 'Latte',
        type: ItemType.PRODUCT,
        unit: 'pcs',
        cost: 1.2,
        retailPrice: 4.0,
        laborCost: 0.5,
        stockQuantity: 0,
        imageUrl:
          'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=1937&auto=format&fit=crop',
        attributes: { category: 'Coffee', size: 'Medium', caffeine: 'Medium' },
        variants: [
          { name: 'Regular (12oz)', price: 4.0, sku: 'DRINK-LAT-REG' },
          { name: 'Large (16oz)', price: 5.0, sku: 'DRINK-LAT-LRG' },
        ],
        modifiers: [
          {
            name: 'Milk Type',
            required: false,
            allowMultiple: false,
            options: [
              { name: 'Oat Milk', price: 0.5 },
              { name: 'Almond Milk', price: 0.5 },
              { name: 'Soy Milk', price: 0.5 },
            ],
          },
          {
            name: 'Syrup',
            required: false,
            allowMultiple: true,
            options: [
              { name: 'Vanilla', price: 0.5 },
              { name: 'Caramel', price: 0.5 },
              { name: 'Hazelnut', price: 0.5 },
            ],
          },
        ],
      }),
    );

    const cappuccino = await itemRepo.save(
      itemRepo.create({
        sku: 'DRINK-CAP',
        name: 'Cappuccino',
        type: ItemType.PRODUCT,
        unit: 'pcs',
        cost: 1.1,
        retailPrice: 3.8,
        laborCost: 0.5,
        stockQuantity: 0,
        imageUrl:
          'https://images.unsplash.com/photo-1572442388796-11668a67e53d?q=80&w=1935&auto=format&fit=crop',
        attributes: { category: 'Coffee', size: 'Medium', caffeine: 'Medium' },
        variants: [
          { name: 'Regular', price: 3.8, sku: 'DRINK-CAP-REG' },
          { name: 'Large', price: 4.8, sku: 'DRINK-CAP-LRG' },
        ],
        modifiers: [
          {
            name: 'Toppings',
            required: false,
            allowMultiple: true,
            options: [
              { name: 'Extra Foam', price: 0 },
              { name: 'Cinnamon Dust', price: 0 },
              { name: 'Chocolate Sprinkles', price: 0 },
            ],
          },
        ],
      }),
    );
    const croissant = await itemRepo.save(
      itemRepo.create({
        sku: 'FOOD-CRO',
        name: 'Butter Croissant',
        type: ItemType.PRODUCT,
        unit: 'pcs',
        cost: 0.8,
        retailPrice: 3.5,
        laborCost: 0,
        stockQuantity: 30,
        imageUrl:
          'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=1926&auto=format&fit=crop',
        attributes: { category: 'Bakery', calories: 250, isVegetarian: true },
      }),
    );

    await stockRepo.save(
      stockRepo.create({ product: croissant, warehouse, quantity: 30 }),
    );

    // 6. Create Recipes
    await materialRepo.save([
      materialRepo.create({
        product: espresso,
        material: beans,
        quantity: 0.018,
        unit: 'kg',
      }),
      materialRepo.create({
        product: latte,
        material: beans,
        quantity: 0.018,
        unit: 'kg',
      }),
      materialRepo.create({
        product: latte,
        material: milk,
        quantity: 0.25,
        unit: 'L',
      }),
      materialRepo.create({
        product: cappuccino,
        material: beans,
        quantity: 0.018,
        unit: 'kg',
      }),
      materialRepo.create({
        product: cappuccino,
        material: milk,
        quantity: 0.2,
        unit: 'L',
      }),
    ]);

    // 7. Generate Real Sales (Daily, Weekly, Monthly)
    console.log('Generating sales transactions...');
    const now = new Date();
    const menu = [espresso, latte, cappuccino, croissant];

    // Helper to create a random order
    const createRandomOrder = async (date: Date) => {
      const order = orderRepo.create({
        createdAt: date,
        status: OrderStatus.COMPLETED,
        paymentMethod:
          Math.random() > 0.3 ? PaymentMethod.CASH : PaymentMethod.CARD,
        warehouse,
        subTotal: 0,
        totalAmount: 0,
        taxRate: 0,
        taxAmount: 0,
        discountAmount: 0,
        amountPaid: 0,
      });

      const savedOrder = await orderRepo.save(order);
      const itemsCount = Math.floor(Math.random() * 3) + 1;
      let total = 0;

      for (let i = 0; i < itemsCount; i++) {
        const product = menu[Math.floor(Math.random() * menu.length)];
        const qty = Math.floor(Math.random() * 2) + 1;
        const subtotal = Number(product.retailPrice) * qty;

        await orderItemRepo.save(
          orderItemRepo.create({
            order: savedOrder,
            product,
            quantity: qty,
            unitPrice: product.retailPrice,
            subtotal,
          }),
        );
        total += subtotal;
      }

      savedOrder.subTotal = total;
      savedOrder.totalAmount = total;
      savedOrder.amountPaid = total;
      await orderRepo.save(savedOrder);
    };

    // Past 30 days of sales
    for (let i = 0; i < 60; i++) {
      const orderDate = new Date();
      orderDate.setDate(now.getDate() - Math.floor(Math.random() * 30));
      orderDate.setHours(
        Math.floor(Math.random() * 12) + 8,
        Math.floor(Math.random() * 60),
      );
      await createRandomOrder(orderDate);
    }

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

resetAndSeed();
