import { DataSource } from 'typeorm';
import { Customer } from '../domain/model/customer.model';
import { Supplier } from '../domain/model/supplier.model';
import { InventoryItem } from '../domain/model/inventory-item.model';
import { ProductMaterial } from '../domain/model/product-material.model';
import { Warehouse } from '../domain/model/warehouse.model';
import { ProductStock } from '../domain/model/product-stock.model';
import { Branch } from '../domain/model/branch.model';
import { Order, OrderItem } from '../domain/model/order.model';
import { StockTransaction } from '../domain/model/stock-transaction.model';
import { PurchaseOrder } from '../domain/model/purchase-order.model';
import { PurchaseOrderItem } from '../domain/model/purchase-order-item.model';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5437'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'erp_dev',
  entities: [
    Customer,
    Supplier,
    InventoryItem,
    ProductMaterial,
    Warehouse,
    ProductStock,
    Branch,
    Order,
    OrderItem,
    StockTransaction,
    PurchaseOrder,
    PurchaseOrderItem,
  ],
  synchronize: false,
});

const customers = [
  {
    name: 'John Doe',
    phone: '012345678',
    email: 'john@example.com',
    address: '#123, Street 1, Phnom Penh',
  },
  {
    name: 'Jane Smith',
    phone: '098765432',
    email: 'jane@example.com',
    address: '#456, Street 2, Siem Reap',
  },
  {
    name: 'Bob Johnson',
    phone: '011223344',
    email: 'bob@example.com',
    address: '#789, Street 3, Battambang',
  },
  {
    name: 'Alice Brown',
    phone: '055667788',
    email: 'alice@example.com',
    address: '#101, Street 4, Kampot',
  },
  {
    name: 'Charlie Wilson',
    phone: '099887766',
    email: 'charlie@example.com',
    address: '#202, Street 5, Sihanoukville',
  },
];

const suppliers = [
  {
    name: 'Global Gold Supplies',
    contactName: 'Mr. Gold',
    phone: '012345001',
    email: 'contact@globalgold.com',
    address: 'Gold Tower, Phnom Penh',
  },
  {
    name: 'Silver Star Trading',
    contactName: 'Ms. Silver',
    phone: '012345002',
    email: 'info@silverstar.com',
    address: 'Silver Market, Phnom Penh',
  },
  {
    name: 'Gemstone Wholesalers',
    contactName: 'Mr. Diamond',
    phone: '012345003',
    email: 'sales@gemstones.com',
    address: 'Gem Street, Pailin',
  },
];

async function seed() {
  try {
    console.log('Connecting to database...');
    await dataSource.initialize();
    console.log('Connected!');

    const customerRepo = dataSource.getRepository(Customer);
    const supplierRepo = dataSource.getRepository(Supplier);

    // Seed Customers
    console.log('Seeding Customers...');
    for (const c of customers) {
      const exists = await customerRepo.findOneBy({ email: c.email });
      if (!exists) {
        const customer = customerRepo.create(c);
        await customerRepo.save(customer);
        console.log(`Created customer: ${c.name}`);
      } else {
        console.log(`Customer exists: ${c.name}`);
      }
    }

    // Seed Suppliers
    console.log('Seeding Suppliers...');
    for (const s of suppliers) {
      const exists = await supplierRepo.findOneBy({ email: s.email });
      if (!exists) {
        const supplier = supplierRepo.create(s);
        await supplierRepo.save(supplier);
        console.log(`Created supplier: ${s.name}`);
      } else {
        console.log(`Supplier exists: ${s.name}`);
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
