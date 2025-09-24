

export interface Order {

  id: string;
  orderNumber: string;
  supplierId:number;
  customerId:number | null;
  supplierName:string;
  customerName:string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  orderDate: Date;
  expectedDeliveryDate: Date;
  actualDeliveryDate?: Date;
  notes?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  orderType:OrderType
}

export interface OrderItem {
  id: string;
  inventoryItemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export enum OrderStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  RETURNED = 'returned'
}

export interface OrderSummary {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalValue: number;
  averageOrderValue: number;
}

export enum OrderType{
  CUSTOMER,SUPPLIER
}

export class Customer {
  id?: number;
  name: string = '';
  contactPerson: string = '';
  email: string = '';
  phoneNumber: string = '';
  address: string = '';
  city: string = '';
  state: string = '';
  zipCode: string = '';
  country: string = '';
  taxId: string = '';
  paymentTerms: string = '';
  status: string = 'ACTIVE';
  createdAt?: Date;
  updatedAt?: Date;

  constructor(init?: Partial<Customer>) {
    Object.assign(this, init);
    
    // Set default values for dates if not provided
    if (!this.createdAt) {
      this.createdAt = new Date();
    }
    if (!this.updatedAt) {
      this.updatedAt = new Date();
    }
  }
}