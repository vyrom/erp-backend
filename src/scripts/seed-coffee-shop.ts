import { DataSource } from 'typeorm';
import {
  InventoryItem,
  InventoryAttributes,
  MetalType,
  MetalPurity,
  GemCut,
  GemClarity,
  GemColor,
  ItemType,
} from '../domain/model/inventory-item.model';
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
  synchronize: false, // Don't sync schema here, just data
});

async function seed() {
  try {
    console.log('Connecting to database...');
    await dataSource.initialize();
    console.log('Connected!');

    const branchRepo = dataSource.getRepository(Branch);
    const warehouseRepo = dataSource.getRepository(Warehouse);
    const itemRepo = dataSource.getRepository(InventoryItem);
    const stockRepo = dataSource.getRepository(ProductStock);
    const customerRepo = dataSource.getRepository(Customer);
    const materialRepo = dataSource.getRepository(ProductMaterial);
    const unitRepo = dataSource.getRepository(Unit);

    // 0. Create Units
    const units = [
      { name: 'kg', description: 'Kilogram' },
      { name: 'g', description: 'Gram' },
      { name: 'L', description: 'Liter' },
      { name: 'ml', description: 'Milliliter' },
      { name: 'pcs', description: 'Pieces' },
      { name: 'box', description: 'Box' },
    ];

    for (const unitData of units) {
      let unit = await unitRepo.findOneBy({ name: unitData.name });
      if (!unit) {
        console.log(`Creating Unit: ${unitData.name}...`);
        unit = unitRepo.create(unitData);
        await unitRepo.save(unit);
      }
    }

    // 1. Create Branch
    let mainBranch = await branchRepo.findOneBy({ name: 'Downtown Branch' });
    if (!mainBranch) {
      console.log('Creating Downtown Branch...');
      mainBranch = branchRepo.create({
        name: 'Downtown Branch',
        location: '123 Main St, Downtown',
        contact: '555-0101',
      });
      await branchRepo.save(mainBranch);
    }

    // 2. Create Warehouses
    const warehouses = [
      { name: 'Main Cafe', type: 'Physical Store', isDefault: true },
      { name: 'Drive-Thru', type: 'Physical Store', isDefault: false },
      { name: 'Central Kitchen', type: 'Warehouse', isDefault: false },
    ];

    const createdWarehouses: Warehouse[] = [];

    for (const whData of warehouses) {
      let wh = await warehouseRepo.findOneBy({ name: whData.name });
      if (!wh) {
        console.log(`Creating Warehouse: ${whData.name}...`);
        wh = warehouseRepo.create({
          name: whData.name,
          branch: mainBranch,
          isDefault: whData.isDefault,
        });
        await warehouseRepo.save(wh);
      }
      createdWarehouses.push(wh);
    }

    // 3. Create Customers
    const customers = [
      { name: 'John Doe', phone: '555-1001', email: 'john@example.com' },
      { name: 'Jane Smith', phone: '555-1002', email: 'jane@example.com' },
      { name: 'Bob Regular', phone: '555-1003', email: 'bob@example.com' },
    ];

    for (const custData of customers) {
      let cust = await customerRepo.findOneBy({ name: custData.name });
      if (!cust) {
        console.log(`Creating Customer: ${custData.name}...`);
        cust = customerRepo.create(custData);
        await customerRepo.save(cust);
      }
    }

    // 4. Create Raw Materials
    const materials = [
      {
        name: 'Whole Milk',
        sku: 'MAT-MILK-001',
        description: 'Fresh Whole Milk',
        retailPrice: 0,
        cost: 0.8, // per Liter
        type: ItemType.MATERIAL,
        unit: 'L',
        attributes: { category: 'Ingredient', isPerishable: true },
        reorderLevel: 50,
        reorderQuantity: 200,
        imageUrl:
          'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=800&auto=format&fit=crop',
      },
      {
        name: 'Espresso Roast Beans',
        sku: 'MAT-BEAN-001',
        description: 'Bulk Espresso Beans',
        retailPrice: 0,
        cost: 15.0, // per kg
        type: ItemType.MATERIAL,
        unit: 'kg',
        attributes: { category: 'Ingredient' },
        reorderLevel: 10,
        reorderQuantity: 50,
        imageUrl:
          'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&auto=format&fit=crop',
      },
      {
        name: 'Sugar',
        sku: 'MAT-SUGAR-001',
        description: 'White Sugar',
        retailPrice: 0,
        cost: 1.0, // per kg
        type: ItemType.MATERIAL,
        unit: 'kg',
        attributes: { category: 'Ingredient' },
        imageUrl:
          'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=800&auto=format&fit=crop',
      },
      {
        name: 'Paper Cup (12oz)',
        sku: 'MAT-CUP-12',
        description: 'Standard 12oz Paper Cup',
        retailPrice: 0,
        cost: 0.05, // per piece
        type: ItemType.MATERIAL,
        unit: 'pcs',
        attributes: { category: 'Packaging' },
        reorderLevel: 200,
        reorderQuantity: 1000,
        imageUrl:
          'https://images.unsplash.com/photo-1577394745863-75a069e55723?w=800&auto=format&fit=crop',
      },
    ];

    const createdMaterials: InventoryItem[] = [];

    for (const matData of materials) {
      let mat = await itemRepo.findOneBy({ sku: matData.sku });
      if (!mat) {
        console.log(`Creating Material: ${matData.name}...`);
        mat = itemRepo.create({
          ...matData,
          stockQuantity: 0,
          laborCost: 0,
          imageUrl: matData.imageUrl,
        });
        await itemRepo.save(mat);
      } else {
        // Update image if missing
        if (!mat.imageUrl && matData.imageUrl) {
          mat.imageUrl = matData.imageUrl;
          await itemRepo.save(mat);
          console.log(`Updated image for: ${matData.name}`);
        }
      }
      createdMaterials.push(mat);

      // Assign Stock for Materials (Central Kitchen usually holds most, but Shops need them too)
      for (const wh of createdWarehouses) {
        let stock = await stockRepo.findOneBy({
          product: { id: mat.id },
          warehouse: { id: wh.id },
        });

        if (!stock) {
          console.log(`Setting stock for ${mat.name} in ${wh.name}...`);
          stock = stockRepo.create({
            product: mat,
            warehouse: wh,
            quantity: 100, // 100 units of each material
          });
          await stockRepo.save(stock);
        }
      }
    }

    // 5. Create Inventory Items (Coffee Shop Menu)
    const items = [
      {
        name: 'Espresso',
        sku: 'DRINK-ESP-001',
        description: 'Rich and bold single shot espresso',
        retailPrice: 2.5,
        cost: 0.5,
        type: ItemType.PRODUCT,
        attributes: {
          category: 'Drink',
          size: 'Standard',
          isPerishable: false,
        },
        imageUrl:
          'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=800&auto=format&fit=crop',
      },
      {
        name: 'Latte',
        sku: 'DRINK-LAT-001',
        description: 'Espresso with steamed milk and light foam',
        retailPrice: 4.5,
        cost: 1.2,
        type: ItemType.PRODUCT,
        attributes: { category: 'Drink', size: 'Medium', isPerishable: false },
        imageUrl:
          'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=800&auto=format&fit=crop',
      },
      {
        name: 'Cappuccino',
        sku: 'DRINK-CAP-001',
        description: 'Espresso with steamed milk and thick foam',
        retailPrice: 4.5,
        cost: 1.2,
        type: ItemType.PRODUCT,
        attributes: { category: 'Drink', size: 'Medium', isPerishable: false },
        imageUrl:
          'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=800&auto=format&fit=crop',
      },
      {
        name: 'Croissant',
        sku: 'FOOD-CRO-001',
        description: 'Buttery flaky pastry',
        retailPrice: 3.5,
        cost: 1.0,
        type: ItemType.PRODUCT,
        attributes: {
          category: 'Food',
          isPerishable: true,
          expiryDate: '2025-12-31',
        },
        imageUrl:
          'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&auto=format&fit=crop',
      },
      {
        name: 'Blueberry Muffin',
        sku: 'FOOD-MUF-001',
        description: 'Fresh baked blueberry muffin',
        retailPrice: 3.0,
        cost: 0.8,
        type: ItemType.PRODUCT,
        attributes: { category: 'Food', isPerishable: true },
        imageUrl:
          'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=800&auto=format&fit=crop',
      },
      {
        name: 'Coffee Beans (1lb)',
        sku: 'MERCH-BN-001',
        description: 'House blend whole bean coffee',
        retailPrice: 15.0,
        cost: 8.0,
        type: ItemType.BOTH,
        attributes: { category: 'Merchandise', weight: '1lb' },
        imageUrl:
          'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&auto=format&fit=crop',
      },
    ];

    const createdItems: InventoryItem[] = [];

    for (const itemData of items) {
      let item = await itemRepo.findOneBy({ sku: itemData.sku });
      if (!item) {
        console.log(`Creating Item: ${itemData.name}...`);
        item = itemRepo.create({
          ...itemData,
          stockQuantity: 0, // Will be set via ProductStock
          laborCost: 0,
        });
        await itemRepo.save(item);
      } else {
        // Update type and image if exists
        item.type = itemData.type;
        item.imageUrl = itemData.imageUrl;
        await itemRepo.save(item);
      }
      createdItems.push(item);

      // Assign Stock to Warehouses
      for (const wh of createdWarehouses) {
        let stock = await stockRepo.findOneBy({
          product: { id: item.id },
          warehouse: { id: wh.id },
        });

        if (!stock) {
          console.log(`Setting stock for ${item.name} in ${wh.name}...`);
          stock = stockRepo.create({
            product: item,
            warehouse: wh,
            quantity: Math.floor(Math.random() * 50) + 10, // Random stock 10-60
          });
          await stockRepo.save(stock);
        }
      }
    }

    // 6. Create Recipes (ProductMaterials)
    console.log('Creating Recipes...');

    // Helper to find item by SKU
    const findItem = (sku: string) => createdItems.find((i) => i.sku === sku);
    const findMat = (sku: string) =>
      createdMaterials.find((m) => m.sku === sku);

    const recipes = [
      {
        productSku: 'DRINK-ESP-001', // Espresso
        materials: [
          { matSku: 'MAT-BEAN-001', qty: 0.018, unit: 'kg' }, // 18g beans
          { matSku: 'MAT-CUP-12', qty: 1, unit: 'pcs' },
        ],
      },
      {
        productSku: 'DRINK-LAT-001', // Latte
        materials: [
          { matSku: 'MAT-BEAN-001', qty: 0.018, unit: 'kg' }, // 18g beans
          { matSku: 'MAT-MILK-001', qty: 0.2, unit: 'L' }, // 200ml milk
          { matSku: 'MAT-CUP-12', qty: 1, unit: 'pcs' },
        ],
      },
      {
        productSku: 'DRINK-CAP-001', // Cappuccino
        materials: [
          { matSku: 'MAT-BEAN-001', qty: 0.018, unit: 'kg' }, // 18g beans
          { matSku: 'MAT-MILK-001', qty: 0.15, unit: 'L' }, // 150ml milk
          { matSku: 'MAT-CUP-12', qty: 1, unit: 'pcs' },
        ],
      },
    ];

    for (const recipe of recipes) {
      const product = findItem(recipe.productSku);
      if (!product) continue;

      for (const matUsage of recipe.materials) {
        const material = findMat(matUsage.matSku);
        if (!material) continue;

        let pm = await materialRepo.findOneBy({
          product: { id: product.id },
          material: { id: material.id },
        });

        if (!pm) {
          console.log(`Linking ${material.name} to ${product.name}...`);
          pm = materialRepo.create({
            product: product,
            material: material,
            quantity: matUsage.qty,
            unit: matUsage.unit,
          });
          await materialRepo.save(pm);
        }
      }
    }

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seed();
