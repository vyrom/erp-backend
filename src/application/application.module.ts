import { Module } from '@nestjs/common';
import { InventoryController } from './controller/inventory.controller';
import { OrderController } from './controller/order.controller';
import { WarehouseController } from './controller/warehouse.controller';
import { SupplierController } from './controller/supplier.controller';
import { PurchaseOrderController } from './controller/purchase-order.controller';
import { CustomerController } from './controller/customer.controller';
import { CategoryController } from './controller/category.controller';
import { UnitController } from './controller/unit.controller';
import { UserController } from './controller/user.controller';
import { RoleController } from './controller/role.controller';
import { PermissionController } from './controller/permission.controller';
import { AuthController } from './controller/auth.controller';
import { DomainModule } from '../domain/domain.module';
import { InfrastructureModule } from '../infrastructure/infrastructure.module';
import { AuthGuard } from './guard/auth.guard';
import { PermissionsGuard } from './guard/permissions.guard';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [DomainModule, InfrastructureModule],
  controllers: [
    InventoryController,
    OrderController,
    WarehouseController,
    SupplierController,
    PurchaseOrderController,
    CustomerController,
    CategoryController,
    UnitController,
    UserController,
    RoleController,
    PermissionController,
    AuthController,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard,
    },
  ],
})
export class ApplicationModule {}
