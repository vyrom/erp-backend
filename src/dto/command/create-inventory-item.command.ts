import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumber,
  IsOptional,
  ValidateNested,
  Min,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
import {
  MetalType,
  MetalPurity,
  GemCut,
  GemClarity,
  GemColor,
  ItemType,
} from '../../domain/model/inventory-item.model';
import { SaveAction } from './save-action.enum';

class ProductVariantDto {
  @ApiProperty({ description: 'Variant name', example: 'Small' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Variant price', example: 10.0 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({ description: 'Variant SKU', example: 'SKU-VARIANT-001' })
  @IsString()
  @IsOptional()
  sku?: string;
}

class ProductModifierOptionDto {
  @ApiProperty({ description: 'Modifier option name', example: 'Extra Shot' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Modifier option price', example: 0.5 })
  @IsNumber()
  price: number;
}

class ProductModifierGroupDto {
  @ApiProperty({ description: 'Modifier group name', example: 'Add-ons' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'List of modifier options',
    type: [ProductModifierOptionDto],
  })
  @ValidateNested({ each: true })
  @Type(() => ProductModifierOptionDto)
  options: ProductModifierOptionDto[];

  @ApiPropertyOptional({ description: 'Allow multiple selections', example: false })
  @IsBoolean()
  @IsOptional()
  allowMultiple?: boolean;

  @ApiPropertyOptional({ description: 'Is selection required', example: true })
  @IsBoolean()
  @IsOptional()
  required?: boolean;
}

class InventoryAttributesDto {
  @ApiPropertyOptional({
    description: 'Metal type',
    enum: MetalType,
    example: MetalType.GOLD,
  })
  @IsEnum(MetalType)
  @IsOptional()
  metalType?: MetalType;

  @ApiPropertyOptional({
    description: 'Metal purity',
    enum: MetalPurity,
    example: MetalPurity.K18,
  })
  @IsEnum(MetalPurity)
  @IsOptional()
  metalPurity?: MetalPurity;

  @ApiPropertyOptional({ description: 'Metal weight in grams', example: 5.5 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  metalWeightGrams?: number;

  @ApiPropertyOptional({ description: 'Gem type', example: 'Diamond' })
  @IsString()
  @IsOptional()
  gemType?: string;

  @ApiPropertyOptional({ description: 'Gem weight in carats', example: 1.2 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  gemWeightCarat?: number;

  @ApiPropertyOptional({
    description: 'Gem cut',
    enum: GemCut,
    example: GemCut.ROUND,
  })
  @IsEnum(GemCut)
  @IsOptional()
  gemCut?: GemCut;

  @ApiPropertyOptional({
    description: 'Gem clarity',
    enum: GemClarity,
    example: GemClarity.VS1,
  })
  @IsEnum(GemClarity)
  @IsOptional()
  gemClarity?: GemClarity;

  @ApiPropertyOptional({
    description: 'Gem color',
    enum: GemColor,
    example: GemColor.D,
  })
  @IsEnum(GemColor)
  @IsOptional()
  gemColor?: GemColor;

  @ApiPropertyOptional({ description: 'Size', example: 'M' })
  @IsString()
  @IsOptional()
  size?: string;

  @ApiPropertyOptional({ description: 'Category', example: 'Rings' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ description: 'Expiry date', example: '2026-12-31' })
  @IsString()
  @IsOptional()
  expiryDate?: string;
}

class ProductMaterialDto {
  @ApiProperty({ description: 'Material inventory item ID', example: 'uuid-material-001' })
  @IsString()
  @IsNotEmpty()
  materialId: string;

  @ApiProperty({ description: 'Quantity of material needed', example: 2 })
  @IsNumber()
  @Min(0)
  quantity: number;
}

export class CreateInventoryItemCommand {
  @ApiProperty({ description: 'Stock Keeping Unit code', example: 'SKU-001' })
  @IsString()
  @IsNotEmpty()
  sku: string;

  @ApiPropertyOptional({
    description: 'Item type',
    enum: ItemType,
    example: ItemType.PRODUCT,
  })
  @IsEnum(ItemType)
  @IsOptional()
  type?: ItemType;

  @ApiProperty({ description: 'Item name', example: 'Gold Ring' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Item description', example: '18K gold ring with diamond' })
  @IsString()
  @IsOptional()
  description: string;

  @ApiPropertyOptional({ description: 'Image URL', example: 'https://example.com/image.png' })
  @IsString()
  @IsOptional()
  imageUrl: string;

  @ApiPropertyOptional({ description: 'Category', example: 'Jewelry' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ description: 'Unit of measurement', example: 'piece' })
  @IsString()
  @IsOptional()
  unit?: string;

  @ApiPropertyOptional({
    description: 'Inventory attributes (metal, gem, size, etc.)',
    type: InventoryAttributesDto,
  })
  @ValidateNested()
  @Type(() => InventoryAttributesDto)
  @IsOptional()
  attributes?: InventoryAttributesDto;

  @ApiPropertyOptional({ description: 'Selling price', example: 150.0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number;

  @ApiPropertyOptional({ description: 'Cost price', example: 80.0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  cost?: number;

  @ApiPropertyOptional({
    description: 'List of product materials (recipe)',
    type: [ProductMaterialDto],
  })
  @ValidateNested({ each: true })
  @Type(() => ProductMaterialDto)
  @IsOptional()
  productMaterials?: ProductMaterialDto[];

  @ApiPropertyOptional({
    description: 'List of product variants',
    type: [ProductVariantDto],
  })
  @ValidateNested({ each: true })
  @Type(() => ProductVariantDto)
  @IsOptional()
  variants?: ProductVariantDto[];

  @ApiPropertyOptional({
    description: 'List of product modifier groups',
    type: [ProductModifierGroupDto],
  })
  @ValidateNested({ each: true })
  @Type(() => ProductModifierGroupDto)
  @IsOptional()
  modifiers?: ProductModifierGroupDto[];

  @ApiProperty({ description: 'Labor cost', example: 25.0 })
  @IsNumber()
  @Min(0)
  laborCost: number;

  @ApiProperty({ description: 'Current stock quantity', example: 100 })
  @IsNumber()
  @Min(0)
  stockQuantity: number;

  @ApiPropertyOptional({ description: 'Reorder level threshold', example: 10 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  reorderLevel?: number;

  @ApiPropertyOptional({ description: 'Reorder quantity', example: 50 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  reorderQuantity?: number;

  @ApiProperty({
    description: 'Save action after create',
    enum: SaveAction,
    example: SaveAction.SAVE_AND_EDIT,
    required: false,
    default: SaveAction.SAVE_AND_EDIT,
  })
  @IsEnum(SaveAction)
  @IsOptional()
  saveAction?: SaveAction;
}
