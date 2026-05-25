import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { OrderService } from '../domain/service/order.service';
import { InventoryService } from '../domain/service/inventory.service';
import { WarehouseService } from '../domain/service/warehouse.service';
import { CreateOrderCommand } from '../dto/command/create-order.command';
import { PaymentMethod } from '../domain/model/order.model';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const orderService = app.get<OrderService>('OrderService');
  const inventoryService = app.get<InventoryService>('InventoryService');
  const warehouseService = app.get<WarehouseService>('WarehouseService');

  console.log('Seeding Cappuccino Sales...');

  try {
    // 1. Get Cappuccino Product
    const items = await inventoryService.getAllItems(1, 1, 'Cappuccino');
    const cappuccino = items.items.find((i) => i.sku === 'CAPP-001');

    if (!cappuccino) {
      console.error(
        'Cappuccino (CAPP-001) not found. Please run seed-cappuccino.ts first.',
      );
      process.exit(1);
    }

    console.log(`Found Cappuccino: ${cappuccino.id}`);

    // 2. Get Default Warehouse
    const warehouse = await warehouseService.getDefaultWarehouse();
    if (!warehouse) {
      console.error('Default Warehouse not found.');
      process.exit(1);
    }

    // 3. Define Orders
    const orders: CreateOrderCommand[] = [
      {
        warehouseId: warehouse.id,
        paymentMethod: PaymentMethod.CASH,
        amountPaid: 3.5,
        items: [
          {
            productId: cappuccino.id,
            quantity: 1,
            selectedVariant: { name: 'Small', price: 3.5 },
            selectedModifiers: [
              { group: 'Sugar Level', name: '0%', price: 0 },
              { group: 'Ice Level', name: 'Normal Ice', price: 0 },
            ],
          },
        ],
      },
      {
        warehouseId: warehouse.id,
        paymentMethod: PaymentMethod.CARD,
        amountPaid: 6.25, // 4.50 + 1.00 + 0.75
        items: [
          {
            productId: cappuccino.id,
            quantity: 1,
            selectedVariant: { name: 'Medium', price: 4.5 },
            selectedModifiers: [
              { group: 'Sugar Level', name: '50%', price: 0 },
              { group: 'Ice Level', name: 'Less Ice', price: 0 },
              { group: 'Toppings', name: 'Whipped Cream', price: 1.0 },
              { group: 'Toppings', name: 'Caramel Drizzle', price: 0.75 },
            ],
          },
        ],
      },
      {
        warehouseId: warehouse.id,
        paymentMethod: PaymentMethod.CASH,
        amountPaid: 15.0,
        items: [
          // 2 Large Cappuccinos
          {
            productId: cappuccino.id,
            quantity: 2,
            selectedVariant: { name: 'Large', price: 5.5 }, // 11.00
            selectedModifiers: [
              { group: 'Sugar Level', name: '100%', price: 0 },
              { group: 'Ice Level', name: 'Extra Ice', price: 0 },
              { group: 'Toppings', name: 'Chocolate Powder', price: 0.5 }, // + 1.00 for 2 items
            ],
          },
        ],
      },
    ];

    // 4. Create Orders
    for (const [index, cmd] of orders.entries()) {
      console.log(`Creating Order ${index + 1}...`);
      const order = await orderService.createOrder(cmd);
      console.log(
        `Order ${index + 1} created: ${order.id}. Total: ${order.totalAmount}`,
      );
    }

    console.log('Seeding completed successfully.');
  } catch (error) {
    console.error('Error seeding sales:', error);
  }

  await app.close();
}

bootstrap();
