// src/app/models/supplier-request.model.ts


export interface SupplierRequest {
  supplierName: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  rating?: number;
  address: Address;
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


export interface Address {
  addressStreet: string;
  addressCity: string;
  addressState: string;
  addressPostalCode: string;
  addressCountry: string;
}


export interface SupplierResponse {
  supplierId: number;
  supplierName: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  rating: number;
  contractFile?: string;
  address: Address;
  userId: number;
}



export interface Supplier {
  supplierId?: number;
  supplierName: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  rating?: number;
  contractFile?: string;
  address: Address;
  userId?: number;
}

