import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { InventoryItem } from './inventory-item.model';
import { Warehouse } from './warehouse.model';

export enum StockTransactionType {
  IN = 'in', // Stock added (e.g. Purchase, Return)
  OUT = 'out', // Stock removed (e.g. Sale, Damage)
  ADJUSTMENT = 'adjustment', // Correction
  SET = 'set', // Explicitly set stock level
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

  @Column({
    type: 'enum',
    enum: StockTransactionType,
  })
  type: StockTransactionType;

  @Column('decimal', { precision: 10, scale: 4 })
  quantity: number; // The amount changed (absolute value)

  @Column('decimal', { precision: 10, scale: 4 })
  previousStock: number;

  @Column('decimal', { precision: 10, scale: 4 })
  newStock: number;

  @Column({ nullable: true })
  reason: string;

  @Column({ nullable: true })
  referenceId: string; // e.g., Order ID

  @CreateDateColumn()
  createdAt: Date;
}
