import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/environment';

export interface ProductionSchedule {
  psId: number;
  startDate: string;
  endDate: string;
  deadline: string;
  quantity: number;
  status: string;
  productName:string;
  completedQuantity?: number;
}

export interface Category {
  categoryId: number;
  categoryName: string;
}

export interface Product {
  productId: number;
  productName: string;
  productDescription: string;
  threshold: number;
  demandedQuantity: number | null;
  category: Category;
  productUnitPrice: number;
  productQuantity: number;
}

export interface DeliveredProduct {
  psId: number;
  startDate: string;
  endDate: string;
  quantity: number;
  status: string;
  completedQuantity: number;
  qcBufferHours: number;
  productName: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProductionService {
  private baseUrl = environment.apiUrl

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  constructor(private http: HttpClient) {}

  getScheduledProducts(): Observable<ProductionSchedule[]> {
    const headers = this.getAuthHeaders();
    return this.http.get<ProductionSchedule[]>(
      `${this.baseUrl}/product-schedule/list`,
      { headers }
    );
  }

  dispatchProduct(psId: number): Observable<ProductionSchedule> {
    return this.http.post<ProductionSchedule>(
      `${this.baseUrl}/product-schedule/dispatch/${psId}`,
      {}
    );
  }

  getDeliveredProducts(): Observable<DeliveredProduct[]> {
    const headers = this.getAuthHeaders();
    return this.http.get<DeliveredProduct[]>(
      `${this.baseUrl}/product-schedule/delivered-products`,
      { headers }
    );
  }

  exportDeliveredXLS(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/product-schedule/export-delivered/xls`, {
      responseType: 'blob',
    });
  }

  exportDeliveredPDF(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/product-schedule/export-delivered/pdf`, {
      responseType: 'blob',
    });
  }
}
