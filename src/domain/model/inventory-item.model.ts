import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ProductMaterial } from './product-material.model';

export enum MetalType {
  GOLD = 'Gold',
  PLATINUM = 'Platinum',
  SILVER = 'Silver',
  PALLADIUM = 'Palladium',
}

export enum MetalPurity {
  K24 = '24k',
  K22 = '22k',
  K18 = '18k',
  K14 = '14k',
  PT950 = 'Pt950',
  PT900 = 'Pt900',
  AG925 = '925', // Sterling Silver
}

export enum GemCut {
  ROUND = 'Round',
  PRINCESS = 'Princess',
  EMERALD = 'Emerald',
  OVAL = 'Oval',
  PEAR = 'Pear',
  MARQUISE = 'Marquise',
  CUSHION = 'Cushion',
  RADIANT = 'Radiant',
}

export enum GemClarity {
  FL = 'FL',
  IF = 'IF',
  VVS1 = 'VVS1',
  VVS2 = 'VVS2',
  VS1 = 'VS1',
  VS2 = 'VS2',
  SI1 = 'SI1',
  SI2 = 'SI2',
  I1 = 'I1',
  I2 = 'I2',
  I3 = 'I3',
}

export enum GemColor {
  D = 'D',
  E = 'E',
  F = 'F',
  G = 'G',
  H = 'H',
  I = 'I',
  J = 'J',
  K = 'K',
  L = 'L',
  M = 'M',
}

export enum ItemType {
  PRODUCT = 'PRODUCT', // Sellable item
  MATERIAL = 'MATERIAL', // Raw ingredient/part
  BOTH = 'BOTH', // Sellable and used as ingredient
}

export interface InventoryAttributes {
  // Jewelry specific (legacy support)
  metalType?: MetalType;
  metalPurity?: MetalPurity;
  metalWeightGrams?: number;
  gemType?: string;
  gemWeightCarat?: number;
  gemCut?: GemCut;
  gemClarity?: GemClarity;
  gemColor?: GemColor;

  // Generic / Coffee Shop specific
  size?: string; // Small, Medium, Large
  flavor?: string; // Vanilla, Caramel, etc.
  category?: string; // Drink, Food, Merch
  isPerishable?: boolean;
  expiryDate?: string;

  // Allow other properties
  [key: string]: any;
}

@Entity('inventory_items')
export class InventoryItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  sku: string;

  @Column({
    type: 'enum',
    enum: ItemType,
    default: ItemType.PRODUCT,
  })
  type: ItemType;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true })
  imageUrl: string;

  @Column({ nullable: true })
  category: string;

  @Column({ nullable: true })
  unit: string;

  @Column({ type: 'jsonb', nullable: true })
  variants: { name: string; price: number; sku?: string }[];

  @Column({ type: 'jsonb', nullable: true })
  modifiers: {
    name: string;
    options: { name: string; price: number }[];
    allowMultiple?: boolean;
    required?: boolean;
  }[];

  @Column({ type: 'jsonb' })
  attributes: InventoryAttributes;

  @Column('decimal', { precision: 10, scale: 2 })
  laborCost: number;

  @Column('decimal', { precision: 10, scale: 2 })
  retailPrice: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  cost: number;

  @Column('decimal', { precision: 10, scale: 4 })
  stockQuantity: number;

  @Column('decimal', { precision: 10, scale: 4, default: 0 })
  reorderLevel: number;

  @Column('decimal', { precision: 10, scale: 4, default: 0 })
  reorderQuantity: number;

  @OneToMany(
    () => ProductMaterial,
    (productMaterial) => productMaterial.product,
  )
  productMaterials: ProductMaterial[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  constructor(partial: Partial<InventoryItem>) {
    Object.assign(this, partial);
  }
}
