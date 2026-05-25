import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { InfrastructureModule } from '../infrastructure/infrastructure.module';
import { AuthServiceImpl } from './service/impl/auth.service.impl';
import { UserServiceImpl } from './service/impl/user.service.impl';
import { CategoryServiceImpl } from './service/impl/category.service.impl';
import { CustomerServiceImpl } from './service/impl/customer.service.impl';
import { InventoryServiceImpl } from './service/impl/inventory.service.impl';
import { OrderServiceImpl } from './service/impl/order.service.impl';
import { PermissionServiceImpl } from './service/impl/permission.service.impl';
import { PricingServiceImpl } from './service/impl/pricing.service.impl';
import { PurchaseOrderServiceImpl } from './service/impl/purchase-order.service.impl';
import { RoleServiceImpl } from './service/impl/role.service.impl';
import { StockTransactionServiceImpl } from './service/impl/stock-transaction.service.impl';
import { SupplierServiceImpl } from './service/impl/supplier.service.impl';
import { UnitServiceImpl } from './service/impl/unit.service.impl';
import { WarehouseServiceImpl } from './service/impl/warehouse.service.impl';

@Module({
  imports: [
    InfrastructureModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production-2024',
      signOptions: {
        expiresIn: '24h',
      },
    }),
    ConfigModule,
  ],
  providers: [
    {
      provide: 'AuthService',
      useClass: AuthServiceImpl,
    },
    {
      provide: 'UserService',
      useClass: UserServiceImpl,
    },
    {
      provide: 'CategoryService',
      useClass: CategoryServiceImpl,
    },
    {
      provide: 'CustomerService',
      useClass: CustomerServiceImpl,
    },
    {
      provide: 'InventoryService',
      useClass: InventoryServiceImpl,
    },
    {
      provide: 'OrderService',
      useClass: OrderServiceImpl,
    },
    {
      provide: 'PermissionService',
      useClass: PermissionServiceImpl,
    },
    {
      provide: 'PricingService',
      useClass: PricingServiceImpl,
    },
    {
      provide: 'PurchaseOrderService',
      useClass: PurchaseOrderServiceImpl,
    },
    {
      provide: 'RoleService',
      useClass: RoleServiceImpl,
    },
    {
      provide: 'StockTransactionService',
      useClass: StockTransactionServiceImpl,
    },
    {
      provide: 'SupplierService',
      useClass: SupplierServiceImpl,
    },
    {
      provide: 'UnitService',
      useClass: UnitServiceImpl,
    },
    {
      provide: 'WarehouseService',
      useClass: WarehouseServiceImpl,
    },
  ],
  exports: [
    'AuthService',
    'UserService',
    'CategoryService',
    'CustomerService',
    'InventoryService',
    'OrderService',
    'PermissionService',
    'PricingService',
    'PurchaseOrderService',
    'RoleService',
    'StockTransactionService',
    'SupplierService',
    'UnitService',
    'WarehouseService',
  ],
})
export class DomainModule {}
