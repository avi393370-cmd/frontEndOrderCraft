// src/app/services/alert-query.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';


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
  private baseUrl = 'http://localhost:7000/api/alerts'

  constructor(private http: HttpClient) {}

  getLowStock(since?: string): Observable<LowStockItemDto[]> {
    let params = new HttpParams();
    if (since) {
      params = params.set('since', since);
    }
    return this.http.get<LowStockItemDto[]>(`${this.baseUrl}/low-stock`, { params });
  }

  getNewUsers(since?: string): Observable<NewUserAlertDto[]> {
    let params = new HttpParams();
    if (since) {
      params = params.set('since', since);
    }
    return this.http.get<NewUserAlertDto[]>(`${this.baseUrl}/new-users`, { params });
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
