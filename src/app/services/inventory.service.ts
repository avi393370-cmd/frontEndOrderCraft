// inventory.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/environment';

// Model interface for inventory transaction
export interface InventoryTransaction {
  transactionId?: number;
  userId: number | any; // pass logged-in userId or full object
  product: any; // pass productId or product object
  transactionDate?: string;
  transactionType: string;
  quantity: number;
  reference: string;
}


@Injectable({
  providedIn: 'root',
})
export class InventoryService {
  private baseUrl = environment.apiUrl
  constructor(private http: HttpClient) {}




  deliverOrder(orderId: number, user: any): Observable<any> {
    
    return this.http.post<any>(`${this.baseUrl}/orders/inventory/deliver/${orderId}`, user);
  }

  getTransactions(filters?: any): Observable<InventoryTransaction[]> {
   
    let params = new HttpParams();

    if (filters) {
      Object.keys(filters).forEach((key) => {
        if (filters[key]) {
          params = params.set(key, filters[key]);
        }
      });
    }

    return this.http.get<InventoryTransaction[]>(
      `${this.baseUrl}/orders/inventory/getalltransactions`,
      { params }
    );
  }

  // ✅ Export PDF
  exportPdf(filters?: any): Observable<Blob> {
   
    let params = new HttpParams();

    if (filters) {
      Object.keys(filters).forEach((key) => {
        if (filters[key]) {
          params = params.set(key, filters[key]);
        }
      });
    }

    return this.http.get(`${this.baseUrl}/orders/inventory/export/pdf`, {
      params,
      responseType: 'blob', // important for file
    });
  }

  // ✅ Export Excel
  exportExcel(filters?: any): Observable<Blob> {
   
    let params = new HttpParams();

    if (filters) {
      Object.keys(filters).forEach((key) => {
        if (filters[key]) {
          params = params.set(key, filters[key]);
        }
      });
    }

    return this.http.get(`${this.baseUrl}/orders/inventory/export/excel`, {
      params,
      responseType: 'blob', // important for file
    });
  }

  getAllReturnOrders() {
    return this.http.get(`${this.baseUrl}/orders/inventory/getallreturnedorders`);
  }

  approveReturnOrder(returnOrderId: number): Observable<any> {

    return this.http.put<any>(
      `${this.baseUrl}/orders/inventory/approveReturnOrder/${returnOrderId}`,
      {}
    );
  }

  getFilteredReturnOrders(filters?: any): Observable<any> {

    let params = new HttpParams();

    if (filters) {
      Object.keys(filters).forEach((key) => {
        if (filters[key]) {
          params = params.set(key, filters[key]);
        }
      });
    }

    return this.http.get(
      `${this.baseUrl}/orders/returnorder/filter`,
      {

        params,
      }
    );
  }
}
