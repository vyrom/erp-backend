# ERP Backend Architecture Documentation

## Overview

The **ERP Backend** is a NestJS-based enterprise resource planning system designed for jewelry inventory management. It handles inventory tracking, order processing, purchase orders, supplier management, and warehouse operations with multi-branch support.

---

## Technology Stack

| Component | Technology |
|-----------|-------------|
| **Framework** | NestJS 10.x |
| **Database** | PostgreSQL (port 5437, database: erp_dev) |
| **ORM** | TypeORM 0.3.x |
| **Language** | TypeScript 5.x |
| **Validation** | class-validator, class-transformer |
| **Notifications** | Telegram Bot API |

---

## Project Structure

```
ErpBackend/
├── src/
│   ├── main.ts                    # Application entry point
│   ├── app.module.ts               # Root module
│   ├── application/                # Controllers layer
│   │   └── controller/           # REST API endpoints
│   ├── domain/                   # Business logic layer
│   │   ├── adapter/repository/   # Repository interfaces
│   │   ├── model/               # Database entities
│   │   └── service/             # Business services
│   ├── infrastructure/           # External integrations
│   │   ├── database.module.ts   # Database configuration
│   │   ├── adapter/             # TypeORM adapters
│   │   └── io/repository/       # Repository implementations
│   ├── dto/                     # Data Transfer Objects
│   ├── constant/                # Constants and enums
│   └── scripts/                  # Seed and utility scripts
├── .env                          # Environment configuration
└── package.json                 # Dependencies
```

---

## Module Architecture

### 1. Root Module (`app.module.ts`)

The root module imports three main modules:

```typescript
@Module({
  imports: [
    InfrastructureModule,
    DomainModule,
    ApplicationModule,
  ],
})
export class AppModule {}
```

### 2. Infrastructure Module (`infrastructure.module.ts`)

Handles database connections and repository implementations:

- **Database**: PostgreSQL with TypeORM
- **Entities**: All domain models registered here
- **Repositories**: Implementation of repository interfaces

### 3. Domain Module (`domain.module.ts`)

Contains business logic with custom providers:

| Service | Implementation |
|---------|----------------|
| InventoryService | InventoryServiceImpl |
| OrderService | OrderServiceImpl |
| PricingService | PricingServiceImpl |
| StockTransactionService | StockTransactionServiceImpl |
| WarehouseService | WarehouseServiceImpl |
| SupplierService | SupplierServiceImpl |
| PurchaseOrderService | PurchaseOrderServiceImpl |
| CustomerService | CustomerServiceImpl |
| CategoryService | CategoryServiceImpl |
| UnitService | UnitServiceImpl |

### 4. Application Module (`application.module.ts`)

Exposes REST controllers:

| Controller | Base Route | Purpose |
|-----------|------------|---------|
| InventoryController | /inventory | Jewelry inventory CRUD |
| OrderController | /orders | Sales orders |
| WarehouseController | /warehouses | Warehouse management |
| SupplierController | /suppliers | Supplier management |
| PurchaseOrderController | /purchase-orders | Purchase orders |
| CustomerController | /customers | Customer management |
| CategoryController | /categories | Product categories |
| UnitController | /units | Measurement units |

---

## Database Entities

### Core Entities

#### 1. InventoryItem (inventory_items)

Jewelry products with detailed attributes:

```typescript
@Entity('inventory_items')
export class InventoryItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  sku: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'jsonb', nullable: true })
  attributes: {
    metalType: MetalType;
    metalPurity: MetalPurity;
    metalWeightGrams?: number;
    gemType?: string;
    gemWeightCarat?: number;
    gemCut?: string;
    gemClarity?: string;
    gemColor?: string;
  };

  @Column('decimal', { precision: 10, scale: 2 })
  laborCost: number;

  @Column('decimal', { precision: 10, scale: 2 })
  retailPrice: number;

  @Column('int', { default: 0 })
  stockQuantity: number;
}
```

**Metal Types**: GOLD, PLATINUM, SILVER, PALLADIUM

**Metal Purities**:
- Gold: 24k, 22k, 18k, 14k
- Platinum: Pt950, Pt900
- Silver: 925
- Palladium: 950

#### 2. Warehouse (warehouses)

Storage locations belonging to branches:

```typescript
@Entity('warehouses')
export class Warehouse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  location: string;

  @ManyToOne(() => Branch)
  @JoinColumn({ name: 'branch_id' })
  branch: Branch;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### 3. ProductStock (product_stocks)

Inventory quantity per warehouse (unique constraint on product + warehouse):

```typescript
@Entity('product_stocks')
@Unique(['product', 'warehouse'])
export class ProductStock {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => InventoryItem, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: InventoryItem;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @Column('decimal', { precision: 10, scale: 4, default: 0 })
  quantity: number;
}
```

#### 4. StockTransaction (stock_transactions)

Tracks all inventory changes:

```typescript
export enum StockTransactionType {
  IN = 'in',        // Purchase, Return
  OUT = 'out',      // Sale, Damage
  ADJUSTMENT = 'adjustment', // Correction
  SET = 'set',      // Explicitly set stock level
}

@Entity('stock_transactions')
export class StockTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => InventoryItem, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: InventoryItem;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @Column({ type: 'enum', enum: StockTransactionType })
  type: StockTransactionType;

  @Column('decimal', { precision: 10, scale: 4 })
  quantity: number;

  @Column('decimal', { precision: 10, scale: 4 })
  previousStock: number;

  @Column('decimal', { precision: 10, scale: 4 })
  newStock: number;

  @Column({ nullable: true })
  reason: string;
}
```

#### 5. Order (orders)

Customer sales orders:

```typescript
export enum OrderStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum PaymentMethod {
  CASH = 'cash',
  CREDIT_CARD = 'credit_card',
  BANK_TRANSFER = 'bank_transfer',
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  orderNumber: string;

  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  @Column('decimal', { precision: 10, scale: 2 })
  totalAmount: number;

  @Column({ type: 'enum', enum: PaymentMethod })
  paymentMethod: PaymentMethod;

  @Column({ nullable: true })
  notes: string;
}
```

#### 6. PurchaseOrder (purchase_orders)

Supplier purchase orders:

```typescript
export enum PurchaseOrderStatus {
  PENDING = 'pending',
  RECEIVED = 'received',
  RETURNED = 'returned',
  CANCELLED = 'cancelled',
}

export enum PaymentStatus {
  UNPAID = 'unpaid',
  PARTIAL = 'partial',
  PAID = 'paid',
}

@Entity('purchase_orders')
export class PurchaseOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  orderNumber: string;

  @ManyToOne(() => Supplier)
  @JoinColumn({ name: 'supplier_id' })
  supplier: Supplier;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @Column({ type: 'enum', enum: PurchaseOrderStatus, default: PurchaseOrderStatus.PENDING })
  status: PurchaseOrderStatus;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.UNPAID })
  paymentStatus: PaymentStatus;
}
```

#### 7. ProductMaterial (product_materials)

Bill of Materials (BOM) - links finished products to raw materials:

```typescript
@Entity('product_materials')
export class ProductMaterial {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => InventoryItem, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: InventoryItem;  // Finished product

  @ManyToOne(() => InventoryItem, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'material_id' })
  material: InventoryItem;  // Raw material

  @Column('decimal', { precision: 10, scale: 4 })
  quantity: number;

  @Column({ nullable: true })
  unit: string;  // 'g', 'ml', 'pcs'
}
```

#### 8. Other Entities

- **Category** (categories) - Product categories
- **Unit** (units) - Measurement units (kg, pcs, L, ml)
- **Branch** (branches) - Business locations
- **Customer** (customers) - Customer information
- **Supplier** (suppliers) - Supplier information

---

## API Endpoints

### Inventory Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /inventory | Create new inventory item |
| GET | /inventory | List all items (paginated) |
| GET | /inventory/:id | Get single item |
| PUT | /inventory/:id | Update item |
| DELETE | /inventory/:id | Delete item |
| PUT | /inventory/pricing/update | Bulk pricing update |
| POST | /inventory/:id/stock | Adjust stock |
| GET | /inventory/:id/transactions | Get transaction history |
| GET | /inventory/:id/stock-levels | Get stock levels per warehouse |
| GET | /inventory/stats/warehouse/:id | Get warehouse statistics |

### Order Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /orders | Create new order |
| GET | /orders | List all orders |
| GET | /orders/:id | Get order details |
| POST | /orders/:id/payment | Process payment |
| POST | /orders/:id/return | Process return |

### Warehouse Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /warehouses | Create warehouse |
| GET | /warehouses | List warehouses |
| GET | /warehouses/:id | Get warehouse |

### Supplier Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /suppliers | Create supplier |
| GET | /suppliers | List suppliers |
| GET | /suppliers/:id | Get supplier |
| DELETE | /suppliers/:id | Delete supplier |

### Purchase Order Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /purchase-orders | Create purchase order |
| GET | /purchase-orders | List purchase orders |
| GET | /purchase-orders/:id | Get purchase order |
| PUT | /purchase-orders/:id/status | Update status |
| POST | /purchase-orders/:id/payments | Add payment |

### Customer Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /customers | Create customer |
| GET | /customers | List customers |
| GET | /customers/:id | Get customer |
| DELETE | /customers/:id | Delete customer |

### Category Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /categories | Create category |
| GET | /categories | List categories |
| GET | /categories/:id | Get category |
| PUT | /categories/:id | Update category |
| DELETE | /categories/:id | Delete category |

### Unit Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /units | Create unit |
| GET | /units | List units |
| GET | /units/:id | Get unit |
| PUT | /units/:id | Update unit |
| DELETE | /units/:id | Delete unit |

---

## Business Logic

### 1. Pricing Calculation

Jewelry items pricing includes:
- **Material Cost**: Based on metal type, weight, and current metal prices
- **Labor Cost**: Manufacturing labor
- **Gemstone Cost**: Based on gem properties
- **Markup**: Profit margin (typically 50%)

### 2. Stock Management

- Multi-warehouse inventory tracking
- Stock transactions (IN, OUT, ADJUSTMENT, SET)
- Transaction history with previous/new stock levels
- Stock alerts (implied)

### 3. Order Processing

- Order creation with customer association
- Payment processing (cash, credit card, bank transfer)
- Order status workflow: PENDING → PROCESSING → COMPLETED
- Return processing

### 4. Purchase Orders

- Supplier order management
- Receiving workflow (PENDING → RECEIVED)
- Payment tracking (UNPAID, PARTIAL, PAID)

### 5. Bill of Materials (BOM)

- ProductMaterial links finished jewelry to raw materials
- Used for:
  - Calculating material costs
  - Stock consumption tracking
  - Recipe management for custom orders

---

## Configuration

### Environment Variables (.env)

```env
DB_HOST=localhost
DB_PORT=5437
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=erp_dev

# Telegram Notification
TELEGRAM_BOT_TOKEN=8334877213:AAGAiAE8WlebyPz3rAAsaSfHO_5Pd1N5F5U
TELEGRAM_CHAT_ID=-1003843772909
```

### TypeScript Configuration

- Target: ES2021
- Module: CommonJS
- Experimental decorators enabled
- Strict mode disabled for flexibility

---

## Dependency Injection Pattern

The application uses custom provider registration:

```typescript
// Example from domain.module.ts
{
  provide: InventoryService,
  useClass: InventoryServiceImpl,
}
```

Repository interfaces are defined in `domain/adapter/repository/` with implementations in `infrastructure/io/repository/`.

---

## Known Issues (from logs)

1. **Port 3000 in use**: EADDRINUSE errors during development - resolved by killing existing processes
2. **Missing repository methods**: TypeScript errors when repository implementations don't match interfaces
3. **Database sync**: PostgreSQL enum constraints require proper migration

---

## Scripts

### Database Scripts

- `reset-db.ts` - Drop and recreate tables
- `seed-db.ts` - Seed initial inventory data

### Seed Scripts

- `seed-coffee-shop.ts` - Coffee shop inventory
- `seed-cambo-set.ts` - Cambo set products
- Various other product seeding scripts

---

## Telegram Integration

The backend includes Telegram notification service for:
- Order notifications
- Stock alerts
- System events

Bot token and chat ID configured in `.env`.

---

## Summary

This ERP backend provides a comprehensive jewelry inventory management system with:

- ✅ Multi-warehouse inventory tracking
- ✅ Order processing and fulfillment
- ✅ Purchase order management
- ✅ Supplier and customer management
- ✅ Stock transaction history
- ✅ Bill of Materials (BOM) for manufacturing
- ✅ Pricing calculations for jewelry items
- ✅ Telegram notifications

The architecture follows Domain-Driven Design principles with clear separation between application controllers, domain services, and infrastructure implementations.
