export class CreateOrderItemDto {
  productId: string;
  quantity: number;
  selectedVariant?: { name: string; price: number };
  selectedModifiers?: { group: string; name: string; price: number }[];
}

export class CreateOrderCommand {
  items: CreateOrderItemDto[];
  paymentMethod?: string;
  amountPaid?: number;
  warehouseId?: string;
  customerId?: string;
  taxRate?: number;
  discountAmount?: number;
  discountReason?: string;
  voucherCode?: string;
  voucherAmount?: number;
}
