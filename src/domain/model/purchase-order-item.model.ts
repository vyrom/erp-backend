import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PurchaseOrder } from './purchase-order.model';
import { InventoryItem } from './inventory-item.model';

@Entity('purchase_order_items')
export class PurchaseOrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PurchaseOrder, (po) => po.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'purchase_order_id' })
  purchaseOrder: PurchaseOrder;

  @ManyToOne(() => InventoryItem, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: InventoryItem;

  @Column('int')
  quantity: number;

  @Column('decimal', { precision: 20, scale: 2 })
  unitCost: number;

  @Column('decimal', { precision: 20, scale: 2 })
  totalCost: number;
}
