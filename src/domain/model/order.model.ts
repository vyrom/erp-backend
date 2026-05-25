import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { InventoryItem } from './inventory-item.model';
import { Customer } from './customer.model';
import { Warehouse } from './warehouse.model';

export enum OrderStatus {
  COMPLETED = 'completed',
  PENDING = 'pending',
  CANCELLED = 'cancelled',
  RETURNED = 'returned',
}

export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  UPI = 'upi',
  OTHER = 'other',
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.COMPLETED,
  })
  status: OrderStatus;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
    default: PaymentMethod.CASH,
  })
  paymentMethod: PaymentMethod;

  @Column('decimal', { precision: 20, scale: 2, default: 0 })
  subTotal: number;

  @Column('decimal', { precision: 5, scale: 2, default: 0 })
  taxRate: number;

  @Column('decimal', { precision: 20, scale: 2, default: 0 })
  taxAmount: number;

  @Column('decimal', { precision: 20, scale: 2, default: 0 })
  discountAmount: number;

  @Column({ nullable: true })
  discountReason: string;

  @Column({ nullable: true })
  voucherCode: string;

  @Column('decimal', { precision: 20, scale: 2, default: 0 })
  voucherAmount: number;

  @Column('decimal', { precision: 20, scale: 2 })
  totalAmount: number;

  @Column('decimal', { precision: 20, scale: 2, default: 0 })
  amountPaid: number;

  @ManyToOne(() => Customer, (customer) => customer.orders)
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @ManyToOne(() => Warehouse)
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: Warehouse;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];
}

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Order, (order) => order.items)
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @ManyToOne(() => InventoryItem, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: InventoryItem;

  @Column('int')
  quantity: number;

  @Column('decimal', { precision: 20, scale: 2 })
  unitPrice: number;

  @Column({ type: 'jsonb', nullable: true })
  selectedVariant: { name: string; price: number };

  @Column({ type: 'jsonb', nullable: true })
  selectedModifiers: { group: string; name: string; price: number }[];

  @Column('decimal', { precision: 20, scale: 2 })
  subtotal: number;
}
