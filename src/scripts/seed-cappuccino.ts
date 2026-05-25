import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { InventoryService } from '../domain/service/inventory.service';
import { CreateInventoryItemCommand } from '../dto/command/create-inventory-item.command';
import { ItemType } from '../domain/model/inventory-item.model';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const inventoryService = app.get<InventoryService>('InventoryService');

  console.log('Seeding Cappuccino with Variants and Modifiers...');

  const cappuccinoCommand: CreateInventoryItemCommand = {
    name: 'Cappuccino',
    sku: 'CAPP-001',
    description:
      'Classic Italian coffee drink prepared with espresso, hot milk, and steamed milk foam.',
    imageUrl: '',
    type: ItemType.PRODUCT,
    stockQuantity: 100,
    laborCost: 0, // Simplified
    attributes: {
      metalWeightGrams: 0,
    },
    variants: [
      { name: 'Small', price: 3.5, sku: 'CAPP-S' },
      { name: 'Medium', price: 4.5, sku: 'CAPP-M' },
      { name: 'Large', price: 5.5, sku: 'CAPP-L' },
    ],
    modifiers: [
      {
        name: 'Sugar Level',
        options: [
          { name: '0%', price: 0 },
          { name: '10%', price: 0 },
          { name: '20%', price: 0 },
          { name: '50%', price: 0 },
          { name: '100%', price: 0 },
        ],
        allowMultiple: false,
        required: true,
      },
      {
        name: 'Ice Level',
        options: [
          { name: 'No Ice', price: 0 },
          { name: 'Less Ice', price: 0 },
          { name: 'Normal Ice', price: 0 },
          { name: 'Extra Ice', price: 0 },
        ],
        allowMultiple: false,
        required: true,
      },
      {
        name: 'Toppings',
        options: [
          { name: 'Chocolate Powder', price: 0.5 },
          { name: 'Cinnamon', price: 0.5 },
          { name: 'Whipped Cream', price: 1.0 },
          { name: 'Caramel Drizzle', price: 0.75 },
        ],
        allowMultiple: true,
        required: false,
      },
    ],
  };

  try {
    const item = await inventoryService.createItem(cappuccinoCommand);
    console.log('Cappuccino created successfully:', item.id);
    console.log('Variants:', item.variants);
    console.log('Modifiers:', item.modifiers);
  } catch (error) {
    console.error('Error creating Cappuccino:', error);
  }

  await app.close();
}

bootstrap();
