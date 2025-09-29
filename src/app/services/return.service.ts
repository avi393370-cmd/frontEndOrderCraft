import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { ReturnOrder, ReturnStatus, ItemCondition } from '../models/order.model';
 
@Injectable({
  providedIn: 'root'
})
export class ReturnService {
  private returnsSubject = new BehaviorSubject<ReturnOrder[]>([]);
  public returns$ = this.returnsSubject.asObservable();
 
  constructor() {
    this.loadMockData();
  }
 
  createReturn(returnData: Omit<ReturnOrder, 'id' | 'createdAt'>): Observable<ReturnOrder> {
    return new Observable(observer => {
      const newReturn: ReturnOrder = {
        ...returnData,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date()
      };
     
      const currentReturns = this.returnsSubject.value;
      this.returnsSubject.next([...currentReturns, newReturn]);
      observer.next(newReturn);
      observer.complete();
    });
  }
 
  updateReturnStatus(returnId: string, status: ReturnStatus): Observable<ReturnOrder> {
    return new Observable(observer => {
      const currentReturns = this.returnsSubject.value;
      const index = currentReturns.findIndex(r => r.id === returnId);
     
      if (index >= 0) {
        const updatedReturn = { ...currentReturns[index], returnStatus: status };
       
        // If approved, trigger inventory update and refund
        if (status === ReturnStatus.APPROVED) {
          this.processApprovedReturn(updatedReturn);
        }
       
        currentReturns[index] = updatedReturn;
        this.returnsSubject.next([...currentReturns]);
        observer.next(updatedReturn);
      } else {
        observer.error({ message: 'Return not found' });
      }
      observer.complete();
    });
  }
 
  private processApprovedReturn(returnOrder: ReturnOrder): void {
    // This would typically integrate with InventoryService and PaymentService
    // For now, we'll emit events that other services can listen to
    console.log('Processing approved return:', returnOrder);
  }
  getReturns(): Observable<ReturnOrder[]> {
    return this.returns$;
  }
 
  getReturnsByOrder(orderId: string): Observable<ReturnOrder[]> {
    return new Observable(observer => {
      const returns = this.returnsSubject.value.filter(r => r.originalOrderId === orderId);
      observer.next(returns);
      observer.complete();
    });
  }
 
  private loadMockData(): void {
    const mockReturns: ReturnOrder[] = [];
    this.returnsSubject.next(mockReturns);
  }
}
 