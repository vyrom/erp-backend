import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { InventoryItem } from './inventory-item.model';

@Entity('product_materials')
export class ProductMaterial {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => InventoryItem, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: InventoryItem;

  @ManyToOne(() => InventoryItem, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'material_id' })
  material: InventoryItem;

  @Column('decimal', { precision: 10, scale: 4 })
  quantity: number;

  @Column({ nullable: true })
  unit: string; // e.g., 'g', 'ml', 'pcs'

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
