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

export enum ModifierAction {
  ADD = 'add', // Add extra ingredient (e.g. Extra Sugar)
  REMOVE = 'remove', // Remove ingredient (e.g. No Ice)
}

@Entity('modifiers')
export class Modifier {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({
    type: 'enum',
    enum: ModifierAction,
    default: ModifierAction.ADD,
  })
  action: ModifierAction;

  @ManyToOne(() => InventoryItem, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'material_id' })
  material: InventoryItem;

  @Column('decimal', { precision: 10, scale: 4, default: 0 })
  quantity: number; // Amount to add (for ADD) or ignore (for REMOVE, usually 0 or matches BOM)

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
