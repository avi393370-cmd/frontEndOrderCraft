

 
export interface Order {
  id: number;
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
  id: number;
  inventoryItemId: number;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}
 
 
 
export enum OrderStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  PENDING_PAYMENT = 'pending_payment',
  PARTIALLY_PAID = 'partially_paid',
  CONFIRMED = 'confirmed',
  PAID = 'paid',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  RETURNED = 'returned',
  PARTIALLY_RETURNED = 'partially_returned'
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
 
 
 
export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  BANK_TRANSFER = 'bank_transfer',
  CASH = 'cash',
  CHECK = 'check'
}
 
export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded'
}
 
 
export interface ReturnOrder {
  id: string;
  originalOrderId: string;
  returnItems: ReturnItem[];
  returnReason: string;
  returnStatus: ReturnStatus;
  totalRefundAmount: number;
  returnDate: Date;
  processedBy: string;
  createdAt: Date;
}
 
export interface ReturnItem {
  id: string;
  inventoryItemId: string;
  itemName: string;
  returnQuantity: number;
  unitPrice: number;
  refundAmount: number;
  condition: ItemCondition;
}
 
export enum ReturnStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PROCESSED = 'processed'
}
 
export enum ItemCondition {
  NEW = 'new',
  USED = 'used',
  DAMAGED = 'damaged',
  DEFECTIVE = 'defective'
}
 
 
export interface OrderTracking {
  orderId: string;
  status: OrderStatus;
  timestamp: Date;
  description: string;
  location?: string;
  updatedBy: string;
}
 
export interface PaymentPlan {
  orderId: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  minimumPayment: number;
  paymentHistory: Payment[];
  canProceed: boolean;
}
 
export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  paidAmount: number;
  remainingAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionId?: string;
  paymentDate?: Date;
  createdAt: Date;
}
 