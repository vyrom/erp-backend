import {
  InventoryItem,
  InventoryAttributes,
} from '../../domain/model/inventory-item.model';

export class ProductMaterialResponse {
  id: string;
  materialId: string;
  materialName: string;
  materialSku: string;
  quantity: number;
  unit: string;
}

export class InventoryItemResponse {
  id: string;
  sku: string;
  type: string;
  name: string;
  description: string;
  imageUrl: string;
  category: string;
  unit: string;
  attributes: InventoryAttributes;
  variants: { name: string; price: number; sku?: string }[];
  modifiers: {
    name: string;
    options: { name: string; price: number }[];
    allowMultiple?: boolean;
    required?: boolean;
  }[];
  price: number;
  cost: number;
  stock: number;
  reorderLevel: number;
  reorderQuantity: number;
  productMaterials: ProductMaterialResponse[];
  createdAt: Date;

  static fromDomain(
    item: InventoryItem,
    overrideStock?: number,
  ): InventoryItemResponse {
    const response = new InventoryItemResponse();
    response.id = item.id;
    response.sku = item.sku;
    response.type = item.type;
    response.name = item.name;
    response.description = item.description;
    response.imageUrl = item.imageUrl;
    response.category = item.category;
    response.unit = item.unit;
    response.attributes = item.attributes;
    response.variants = item.variants;
    response.modifiers = item.modifiers;
    response.price = item.retailPrice;
    response.cost = item.cost;
    response.stock =
      overrideStock !== undefined ? overrideStock : item.stockQuantity;
    response.reorderLevel = item.reorderLevel;
    response.reorderQuantity = item.reorderQuantity;
    response.productMaterials = item.productMaterials
      ? item.productMaterials.map((pm) => ({
          id: pm.id,
          materialId: pm.material ? pm.material.id : '',
          materialName: pm.material ? pm.material.name : '',
          materialSku: pm.material ? pm.material.sku : '',
          quantity: pm.quantity,
          unit: pm.unit,
        }))
      : [];
    response.createdAt = item.createdAt;
    return response;
  }
}
