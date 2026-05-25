import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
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
import { Modifier } from '../domain/model/modifier.model';
import { User } from '../domain/model/user.model';
import { Role } from '../domain/model/role.model';
import { Permission } from '../domain/model/permission.model';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE'),
        entities: [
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
          Modifier,
          User,
          Role,
          Permission,
        ],
        synchronize: true, // Auto-create tables (dev only)
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
