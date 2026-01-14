export interface Address {
  addressStreet?: string;
  addressCity?: string;
  addressState?: string;
  addressPostalCode?: string;
  addressCountry?: string;
}


export interface SupplierRequest {
  supplierName: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  rating: number;
  address: Address;
 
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
  userId?: number;  
}


export interface ContractUploadResponse {
  fileName: string;
  filePath: string;
  message: string;
}