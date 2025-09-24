export interface Supplier {
  id: number;
  name: string;
  contactPerson: string;
  email: string;
  phoneNumber: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  taxId?: string;
  paymentTerms: string;
  status: SupplierStatus;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

export enum SupplierStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BLACKLISTED = 'blacklisted',
  PENDING_APPROVAL = 'pending_approval'
}

export interface SupplierPerformance {
  supplierId: number;
  supplierName: string;
  totalOrders: number;
  onTimeDeliveries: number;
  onTimePercentage: number;
  totalValue: number;
  averageOrderValue: number;
  qualityRating: number;
  lastOrderDate: Date;
}