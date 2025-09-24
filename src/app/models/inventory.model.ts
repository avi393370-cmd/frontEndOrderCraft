export interface InventoryItem {
  id: number;
  name: string;
  description: string;
  category: ProductCategory;
  sku: string;
  quantity: number;
  minThreshold: number;
  maxThreshold: number;
  unitPrice: number;
  supplier: string;
  location: string;
  status: InventoryStatus;
  createdAt: Date;
  updatedAt: Date;
  lastStockUpdate?: Date;
}

export enum ProductCategory {
  RAW_MATERIALS = 'RAW_MATERIALS',
  FINISHED_GOODS = 'FINISHED_GOODS',
  TOOLS = 'tools'
}

export enum InventoryStatus {
  IN_STOCK = 'in_stock',
  LOW_STOCK = 'low_stock',
  OUT_OF_STOCK = 'out_of_stock',
  DISCONTINUED = 'discontinued'
}

export interface InventoryAdjustment {
  id: string;
  itemId: string;
  adjustmentType: AdjustmentType;
  quantity: number;
  reason: string;
  adjustedBy: string;
  adjustedAt: Date;
}

export enum AdjustmentType {
  INCREASE = 'increase',
  DECREASE = 'decrease',
  CORRECTION = 'correction'
}

export interface InventoryReport {
  totalItems: number;
  totalValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  topMovingItems: InventoryItem[];
  categoryBreakdown: { [key: string]: number };
}