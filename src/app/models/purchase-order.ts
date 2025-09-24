
export interface PurchaseOrderItem {
  materialId: number;
  quantity: number;
  unitPrice: number;
  discount: number;
  taxPercentage: number;
}

export interface PurchaseOrder {
  supplierId: number;
  expectedDeliveryDate: string;
  comments: string;
  items: PurchaseOrderItem[];
}