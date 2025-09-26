import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { Payment, PaymentMethod, PaymentStatus ,PaymentPlan} from '../models/order.model';
 
@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private paymentsSubject = new BehaviorSubject<Payment[]>([]);
  public payments$ = this.paymentsSubject.asObservable();
 
  constructor() {
    this.loadMockData();
  }
 
  processPayment(orderId: string, amount: number, paymentMethod: PaymentMethod): Observable<Payment> {
    return new Observable(observer => {
      setTimeout(() => {
        // Get existing payments for this order
        const existingPayments = this.paymentsSubject.value.filter(p => p.orderId === orderId);
        const totalPaid = existingPayments.reduce((sum, p) => sum + p.amount, 0);
       
        const payment: Payment = {
          id:  Math.random().toString(36).substr(2, 9),
          orderId,
          amount,
          paidAmount: totalPaid + amount,
          remainingAmount: Math.max(0, amount - (totalPaid + amount)),
          paymentMethod,
          paymentStatus: PaymentStatus.COMPLETED,
          transactionId: `TXN-${Date.now()}`,
          paymentDate: new Date(),
          createdAt: new Date()
        };
 
        const currentPayments = this.paymentsSubject.value;
        this.paymentsSubject.next([...currentPayments, payment]);
        observer.next(payment);
        observer.complete();
      }, 2000); // Simulate payment processing delay
    });
  }
 
  getPaymentPlan(orderId: string, totalAmount: number, orderType: string): Observable<PaymentPlan> {
    return new Observable(observer => {
      const existingPayments = this.paymentsSubject.value.filter(p => p.orderId === orderId);
      const paidAmount = existingPayments.reduce((sum, p) => sum + p.amount, 0);
      const remainingAmount = totalAmount - paidAmount;
     
      // For finished goods: 100% payment required
      // For raw materials: 50% minimum payment required
      const minimumPayment = orderType === 'customer' ? totalAmount : totalAmount * 0.5;
      const canProceed = paidAmount >= minimumPayment;
     
      const paymentPlan: PaymentPlan = {
        orderId,
        totalAmount,
        paidAmount,
        remainingAmount,
        minimumPayment,
        paymentHistory: existingPayments,
        canProceed
      };
     
      observer.next(paymentPlan);
      observer.complete();
    });
  }
 
  refundPayment(paymentId: string, refundAmount: number): Observable<Payment> {
    return new Observable(observer => {
      setTimeout(() => {
        const currentPayments = this.paymentsSubject.value;
        const paymentIndex = currentPayments.findIndex(p => p.id === paymentId);
       
        if (paymentIndex >= 0) {
          const refundPayment: Payment = {
            ...currentPayments[paymentIndex],
            id: Math.random().toString().substring(2,9),
            amount: -refundAmount,
            paymentStatus: PaymentStatus.REFUNDED,
            transactionId: `REFUND-${Date.now()}`,
            paymentDate: new Date(),
            createdAt: new Date()
          };
 
          currentPayments.push(refundPayment);
          this.paymentsSubject.next([...currentPayments]);
          observer.next(refundPayment);
        } else {
          observer.error({ message: 'Payment not found' });
        }
        observer.complete();
      }, 1500);
    });
  }
 
  getPaymentsByOrder(orderId: string): Observable<Payment[]> {
    return new Observable(observer => {
      const payments = this.paymentsSubject.value.filter(p => p.orderId === orderId);
      observer.next(payments);
      observer.complete();
    });
  }
 
  private loadMockData(): void {
  const mockPayments: Payment[] = [
    {
      id: '1',
      orderId:  '1',
      amount: 12550.00,
      paidAmount: 12550.00,        // ✅ Added
      remainingAmount: 0,          // ✅ Added
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      paymentStatus: PaymentStatus.COMPLETED,
      transactionId: 'TXN-20240120001',
      paymentDate: new Date('2024-01-20'),
      createdAt: new Date('2024-01-20')
    }
  ];
 
  this.paymentsSubject.next(mockPayments);
}
}
 