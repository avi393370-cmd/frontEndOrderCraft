// src/app/services/alert-query.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/environment';



export interface LowStockItemDto {
  id: number;
  name: string;
  currentStock: number;
  threshold: number;
}

export interface NewUserAlertDto {
  id: number;
  username: string;
  email: string;
  createdAt: string;
}

export interface OrderAlertDto {
  id: number;
  orderNumber: string;
  status: string;
  customerOrSupplierName: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AlertQueryService {
  private baseUrl = environment.apiUrl

  constructor(private http: HttpClient) {}

  getLowStock(): Observable<LowStockItemDto[]> {
   
    return this.http.get<LowStockItemDto[]>(`${this.baseUrl}/products/low-stock`);
  }

  getNewUsers(): Observable<any> {
    
    return this.http.get<any>(`${this.baseUrl}/admin/pending-users`);

  }

  getCancelledOrders(since?: string): Observable<OrderAlertDto[]> {
    let params = new HttpParams();
    if (since) {
      params = params.set('since', since);
    }
    return this.http.get<OrderAlertDto[]>(`${this.baseUrl}/orders/cancelled`, { params });
  }

  getDeliveredOrders(since?: string): Observable<OrderAlertDto[]> {
    let params = new HttpParams();
    if (since) {
      params = params.set('since', since);
    }
    return this.http.get<OrderAlertDto[]>(`${this.baseUrl}/orders/delivered`, { params });
  }
}
