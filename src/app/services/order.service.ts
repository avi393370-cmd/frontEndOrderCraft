// import { inject, Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Observable, BehaviorSubject, of } from 'rxjs';
// import { tap, map, switchMap } from 'rxjs/operators';
// import { Order, OrderStatus, OrderSummary, OrderTracking } from '../models/order.model';
// import { InventoryService } from './inventory.service';
 
// @Injectable({ providedIn: 'root' })
// export class OrderService {
//   private http = inject(HttpClient);
//   private baseUrl = 'http://localhost:7000/api';
 
//   private ordersSubject = new BehaviorSubject<Order[]>([]);
//   public orders$ = this.ordersSubject.asObservable();
//     private trackingSubject = new BehaviorSubject<OrderTracking[]>([]);
//   public tracking$ = this.trackingSubject.asObservable();
 
//   private  inventoryService=inject(InventoryService)
 
//   /** Load orders from backend and push into subject */
//   refreshOrders(): Observable<Order[]> {
//     return this.http.get<Order[]>(`${this.baseUrl}/orders`).pipe(
//       tap((orders) => {
//         console.log('[GET] /orders', orders);
//         this.ordersSubject.next(orders);
//       })
//     );
//   }
 
//   /** Convenience getter that also refreshes once if empty */
//   getOrders(): Observable<Order[]> {
//     if (this.ordersSubject.value.length === 0) {
//       return this.refreshOrders();
//     }
//     return this.orders$;
//   }
 
//   /** Get a single order from subject; if missing, fetch from backend */
//   getOrder(id: number): Observable<Order | undefined> {
//     const existing = this.ordersSubject.value.find((o) => o.id === id);
//     if (existing) return of(existing);
 
//     return this.http.get<Order>(`${this.baseUrl}/orders/${id}`).pipe(
//       tap((order) => {
//         console.log('[GET] /orders/:id', id, order);
//         if (order) {
//           const current = this.ordersSubject.value;
//           const idx = current.findIndex((o) => o.id === id);
//           if (idx >= 0) current[idx] = order;
//           else current.push(order);
//           this.ordersSubject.next([...current]);
//         }
//       }),
//       map((o) => o ?? undefined)
//     );
//   }
 
//   /** Create on backend then push into subject */
//   createOrder(order: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>): Observable<Order> {
//     console.log('[POST] /orders (about to call)', order);
//     return this.http.post<Order>(`${this.baseUrl}/orders`, order).pipe(
//       tap((created) => {
//         console.log('[POST] /orders (response)', created);
//         const next = [...this.ordersSubject.value, created];
//         this.ordersSubject.next(next);
//       })
//     );
//   }
 
//   /** Update on backend then merge into subject */
//   updateOrder(id: number, order: Partial<Order>): Observable<Order> {
//     console.log('[PUT] /orders/:id (about to call)', id, order);
//     return this.http.put<Order>(`${this.baseUrl}/orders/${id}`, order).pipe(
//       tap((updated) => {
//         console.log('[PUT] /orders/:id (response)', id, updated);
//         const current = this.ordersSubject.value;
//         const idx = current.findIndex((o) => o.id === id);
//         if (idx >= 0) {
//           current[idx] = { ...current[idx], ...updated };
//           this.ordersSubject.next([...current]);
//         } else {
//           // If it wasn't in the list, add it
//           this.ordersSubject.next([...current, updated]);
//         }
//       })
//     );
//   }
 
 
 
 
 
//   /** Delete on backend then remove from subject */
//   deleteOrder(id: number): Observable<void> {
//     console.log('[DELETE] /orders/:id (about to call)', id);
//     return this.http.delete<void>(`${this.baseUrl}/orders/${id}`).pipe(
//       tap(() => {
//         console.log('[DELETE] /orders/:id (response)', id);
//         const filtered = this.ordersSubject.value.filter((o) => o.id !== id);
//         this.ordersSubject.next(filtered);
//       })
//     );
//   }
 
//   /** Summary computed from latest backend data */
//   getOrderSummary(): Observable<OrderSummary> {
//     return this.refreshOrders().pipe(
//       map((orders) => {
//         const pendingOrders = orders.filter((o) => o.status === OrderStatus.PENDING);
//         const completedOrders = orders.filter((o) => o.status === OrderStatus.DELIVERED);
//         const totalValue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
//         return {
//           totalOrders: orders.length,
//           pendingOrders: pendingOrders.length,
//           completedOrders: completedOrders.length,
//           totalValue,
//           averageOrderValue: orders.length ? totalValue / orders.length : 0
//         } as OrderSummary;
//       })
//     );
//   }
 
//    addTrackingEntry(orderId:string, status: OrderStatus, description: string, updatedBy: string, location?: string): void {
//     const tracking: OrderTracking = {
//       orderId,
//       status,
//       timestamp: new Date(),
//       description,
//       location,
//       updatedBy
//     };
   
//     const currentTracking = this.trackingSubject.value;
//     this.trackingSubject.next([...currentTracking, tracking]);
//   }
 
//   getOrderTracking(orderId: string): Observable<OrderTracking[]> {
//     return new Observable(observer => {
//       const tracking = this.trackingSubject.value.filter(t => t.orderId === orderId);
//       observer.next(tracking.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()));
//       observer.complete();
//     });
//   }
 
//    private handleInventoryUpdate(order: Order, oldStatus: OrderStatus, newStatus: OrderStatus): void {
//     // Handle customer orders (sales) - reduce inventory when delivered
//     if (order.orderType.toString() === 'customer' && newStatus === OrderStatus.DELIVERED && oldStatus !== OrderStatus.DELIVERED) {
//       order.items.forEach(item => {
//         this.inventoryService.updateInventoryQuantity(
//           item.inventoryItemId,
//           -item.quantity,
//           `Sold via order ${order.orderNumber}`
//         ).subscribe();
//       });
//     }
   
//     // Handle supplier orders (purchases) - increase inventory when delivered
//     if (order.orderType.toString() === 'supplier' && newStatus === OrderStatus.DELIVERED && oldStatus !== OrderStatus.DELIVERED) {
//       order.items.forEach(item => {
//         this.inventoryService.updateInventoryQuantity(
//           item.inventoryItemId,
//           item.quantity,
//           `Received via order ${order.orderNumber}`
//         ).subscribe();
//       });
//     }
//   }
 
//   processReturn(orderId: number, returnItems: any[], returnReason: string): Observable<Order> {
//     return new Observable(observer => {
//       const currentOrders = this.ordersSubject.value;
//       const orderIndex = currentOrders.findIndex(o => o.id === orderId);
     
//       if (orderIndex >= 0) {
//         const order = currentOrders[orderIndex];
       
//         // Update inventory for returned items
//         returnItems.forEach(returnItem => {
//           this.inventoryService.updateInventoryQuantity(
//             returnItem.inventoryItemId,
//             returnItem.returnQuantity,
//             `Returned from order ${order.orderNumber}`
//           ).subscribe();
//         });
       
//         // Update order status
//         const hasFullReturn = returnItems.every(returnItem => {
//           const originalItem = order.items.find(i => i.inventoryItemId === returnItem.inventoryItemId);
//           return originalItem && returnItem.returnQuantity >= originalItem.quantity;
//         });
       
//         const updatedOrder = {
//           ...order,
//           status: hasFullReturn ? OrderStatus.RETURNED : OrderStatus.PARTIALLY_RETURNED,
//           updatedAt: new Date()
//         };
       
//         currentOrders[orderIndex] = updatedOrder;
//         this.ordersSubject.next([...currentOrders]);
//         observer.next(updatedOrder);
//       } else {
//         observer.error({ message: 'Order not found' });
//       }
//       observer.complete();
//     });
//   }
 
// }
 
 