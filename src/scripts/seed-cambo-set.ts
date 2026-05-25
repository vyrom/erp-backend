import { DataSource } from 'typeorm';
import { InventoryItem, ItemType } from '../domain/model/inventory-item.model';
import { ProductMaterial } from '../domain/model/product-material.model';
import { Warehouse } from '../domain/model/warehouse.model';
import { ProductStock } from '../domain/model/product-stock.model';
import { Branch } from '../domain/model/branch.model';
import { Customer } from '../domain/model/customer.model';
import { Order, OrderItem } from '../domain/model/order.model';
import { StockTransaction } from '../domain/model/stock-transaction.model';
import { Supplier } from '../domain/model/supplier.model';
import { PurchaseOrder } from '../domain/model/purchase-order.model';
import { PurchaseOrderItem } from '../domain/model/purchase-order-item.model';
import { Unit } from '../domain/model/unit.model';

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
  ],
  synchronize: false,
});

async function seed() {
  try {
    console.log('Connecting to database...');
    await dataSource.initialize();
    console.log('Connected!');

    const itemRepo = dataSource.getRepository(InventoryItem);
    const materialRepo = dataSource.getRepository(ProductMaterial);
    const stockRepo = dataSource.getRepository(ProductStock);
    const warehouseRepo = dataSource.getRepository(Warehouse);

    // Get Default Warehouse
    const defaultWarehouse = await warehouseRepo.findOneBy({ isDefault: true });
    if (!defaultWarehouse) {
      throw new Error(
        'Default warehouse not found. Please run initial seed first.',
      );
    }

    // 1. Create/Find Coffee
    let coffee = await itemRepo.findOneBy({ sku: 'COFFEE-001' });
    const coffeeImageUrl =
      'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=800&auto=format&fit=crop';

    if (!coffee) {
      console.log('Creating Coffee...');
      coffee = itemRepo.create({
        sku: 'COFFEE-001',
        name: 'Coffee',
        description: 'Fresh brewed coffee',
        type: ItemType.BOTH,
        retailPrice: 2.5,
        laborCost: 0.5,
        stockQuantity: 100, // Legacy
        attributes: { category: 'Drink' },
        imageUrl: coffeeImageUrl,
      });
      await itemRepo.save(coffee);
    } else if (!coffee.imageUrl) {
      console.log('Updating Coffee image...');
      coffee.imageUrl = coffeeImageUrl;
      await itemRepo.save(coffee);
    }

    // Ensure Coffee Stock
    let coffeeStock = await stockRepo.findOneBy({
      product: { id: coffee.id },
      warehouse: { id: defaultWarehouse.id },
    });
    if (!coffeeStock) {
      coffeeStock = stockRepo.create({
        product: coffee,
        warehouse: defaultWarehouse,
        quantity: 100,
      });
      await stockRepo.save(coffeeStock);
    } else {
      coffeeStock.quantity = 100; // Reset to ensure we have enough
      await stockRepo.save(coffeeStock);
    }

    // 2. Create/Find Blueberry Muffin
    let muffin = await itemRepo.findOneBy({ sku: 'MUFFIN-001' });
    const muffinImageUrl =
      'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=800&auto=format&fit=crop';

    if (!muffin) {
      console.log('Creating Blueberry Muffin...');
      muffin = itemRepo.create({
        sku: 'MUFFIN-001',
        name: 'Blueberry Muffin',
        description: 'Fresh blueberry muffin',
        type: ItemType.BOTH,
        retailPrice: 3.0,
        laborCost: 1.0,
        stockQuantity: 100, // Legacy
        attributes: { category: 'Food' },
        imageUrl: muffinImageUrl,
      });
      await itemRepo.save(muffin);
    } else if (!muffin.imageUrl) {
      console.log('Updating Blueberry Muffin image...');
      muffin.imageUrl = muffinImageUrl;
      await itemRepo.save(muffin);
    }

    // Ensure Muffin Stock
    let muffinStock = await stockRepo.findOneBy({
      product: { id: muffin.id },
      warehouse: { id: defaultWarehouse.id },
    });
    if (!muffinStock) {
      muffinStock = stockRepo.create({
        product: muffin,
        warehouse: defaultWarehouse,
        quantity: 100,
      });
      await stockRepo.save(muffinStock);
    } else {
      muffinStock.quantity = 100; // Reset
      await stockRepo.save(muffinStock);
    }

    // 3. Create Cambo Men Set
    let camboSet = await itemRepo.findOneBy({ sku: 'SET-CAMBO-001' });
    const setImageUrl =
      'https://images.unsplash.com/photo-1533089862017-5614a957425c?w=800&auto=format&fit=crop';

    if (!camboSet) {
      console.log('Creating Cambo Men Set...');
      camboSet = itemRepo.create({
        sku: 'SET-CAMBO-001',
        name: 'Cambo Men Set',
        description: 'Set includes 1 Coffee and 3 Blueberry Muffins',
        type: ItemType.PRODUCT,
        retailPrice: 10.0, // Discounted price? 2.5 + 3*3 = 11.5
        laborCost: 0,
        stockQuantity: 0,
        attributes: { category: 'Set' },
        imageUrl: setImageUrl,
      });
      await itemRepo.save(camboSet);
    } else if (!camboSet.imageUrl) {
      console.log('Updating Cambo Men Set image...');
      camboSet.imageUrl = setImageUrl;
      await itemRepo.save(camboSet);
    }

    // 4. Create Recipe (Materials)
    // Clear existing materials for this set to avoid duplicates/conflicts if re-running
    const existingMaterials = await materialRepo.findBy({
      product: { id: camboSet.id },
    });
    if (existingMaterials.length > 0) {
      console.log('Clearing existing materials for Cambo Men Set...');
      await materialRepo.remove(existingMaterials);
    }

    console.log('Creating materials for Cambo Men Set...');
    const mat1 = materialRepo.create({
      product: camboSet,
      material: coffee,
      quantity: 1,
      unit: 'cup',
    });

    const mat2 = materialRepo.create({
      product: camboSet,
      material: muffin,
      quantity: 3,
      unit: 'pcs',
    });

    await materialRepo.save([mat1, mat2]);

    console.log('Seeding completed successfully!');
    console.log('Cambo Men Set created with recipe:');
    console.log('- 1 x Coffee');
    console.log('- 3 x Blueberry Muffin');
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await dataSource.destroy();
  }
}

seed();
