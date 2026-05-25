import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryItem } from '../domain/model/inventory-item.model';
import { Order, OrderItem } from '../domain/model/order.model';
import { StockTransaction } from '../domain/model/stock-transaction.model';
import { Branch } from '../domain/model/branch.model';
import { Warehouse } from '../domain/model/warehouse.model';
import { ProductStock } from '../domain/model/product-stock.model';
import { Supplier } from '../domain/model/supplier.model';
import { PurchaseOrder } from '../domain/model/purchase-order.model';
import { PurchaseOrderItem } from '../domain/model/purchase-order-item.model';
import { Customer } from '../domain/model/customer.model';
import { ProductMaterial } from '../domain/model/product-material.model';
import { Category } from '../domain/model/category.model';
import { Unit } from '../domain/model/unit.model';
import { User } from '../domain/model/user.model';
import { Role } from '../domain/model/role.model';
import { Permission } from '../domain/model/permission.model';
import { ModifierModule } from './modifier.module';
import { InventoryRepositoryImpl } from './io/repository/inventory.repository.impl';
import { ProductMaterialRepositoryImpl } from './io/repository/product-material.repository.impl';
import { OrderRepositoryImpl } from './io/repository/order.repository.impl';
import { StockTransactionRepositoryImpl } from './io/repository/stock-transaction.repository.impl';
import { WarehouseRepositoryImpl } from './io/repository/warehouse.repository.impl';
import { ProductStockRepositoryImpl } from './io/repository/product-stock.repository.impl';
import { BranchRepositoryImpl } from './io/repository/branch.repository.impl';
import { SupplierRepositoryImpl } from './io/repository/supplier.repository.impl';
import { PurchaseOrderRepositoryImpl } from './io/repository/purchase-order.repository.impl';
import { CustomerRepositoryImpl } from './io/repository/customer.repository.impl';
import { CategoryRepositoryImpl } from './io/repository/category.repository.impl';
import { UnitRepositoryImpl } from './io/repository/unit.repository.impl';
import { UserRepositoryImpl } from './io/repository/user.repository.impl';
import { RoleRepositoryImpl } from './io/repository/role.repository.impl';
import { PermissionRepositoryImpl } from './io/repository/permission.repository.impl';
import { TelegramNotificationService } from './notification/telegram-notification.service';
import { DatabaseModule } from './database.module';

@Module({
  imports: [
    DatabaseModule,
    TypeOrmModule.forFeature([
      InventoryItem,
      Order,
      OrderItem,
      StockTransaction,
      Branch,
      Warehouse,
      ProductStock,
      Supplier,
      PurchaseOrder,
      PurchaseOrderItem,
      Customer,
      ProductMaterial,
      Category,
      Unit,
      User,
      Role,
      Permission,
    ]),
    ModifierModule,
  ],
  providers: [
    {
      provide: 'InventoryRepository',
      useClass: InventoryRepositoryImpl,
    },
    {
      provide: 'OrderRepository',
      useClass: OrderRepositoryImpl,
    },
    {
      provide: 'IStockTransactionRepository',
      useClass: StockTransactionRepositoryImpl,
    },
    {
      provide: 'IWarehouseRepository',
      useClass: WarehouseRepositoryImpl,
    },
    {
      provide: 'IProductStockRepository',
      useClass: ProductStockRepositoryImpl,
    },
    {
      provide: 'IBranchRepository',
      useClass: BranchRepositoryImpl,
    },
    {
      provide: 'SupplierRepository',
      useClass: SupplierRepositoryImpl,
    },
    {
      provide: 'PurchaseOrderRepository',
      useClass: PurchaseOrderRepositoryImpl,
    },
    {
      provide: 'CustomerRepository',
      useClass: CustomerRepositoryImpl,
    },
    {
      provide: 'ProductMaterialRepository',
      useClass: ProductMaterialRepositoryImpl,
    },
    {
      provide: 'CategoryRepository',
      useClass: CategoryRepositoryImpl,
    },
    {
      provide: 'UnitRepository',
      useClass: UnitRepositoryImpl,
    },
    {
      provide: 'UserRepository',
      useClass: UserRepositoryImpl,
    },
    {
      provide: 'RoleRepository',
      useClass: RoleRepositoryImpl,
    },
    {
      provide: 'PermissionRepository',
      useClass: PermissionRepositoryImpl,
    },
    {
      provide: 'RoleRepository',
      useClass: RoleRepositoryImpl,
    },
    {
      provide: 'PermissionRepository',
      useClass: PermissionRepositoryImpl,
    },
    {
      provide: 'NotificationService',
      useClass: TelegramNotificationService,
    },
  ],
  exports: [
    DatabaseModule,
    TypeOrmModule,
    'InventoryRepository',
    'OrderRepository',
    'IStockTransactionRepository',
    'IWarehouseRepository',
    'IProductStockRepository',
    'IBranchRepository',
    'SupplierRepository',
    'PurchaseOrderRepository',
    'CustomerRepository',
    'ProductMaterialRepository',
    'CategoryRepository',
    'UnitRepository',
    'UserRepository',
    'RoleRepository',
    'PermissionRepository',
    ModifierModule,
    'NotificationService',
  ],
})
export class InfrastructureModule {}
