import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProcurementService {
  private BASE_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}


  createOrder(orderData: any): Observable<any> {
 
    return this.http.post(`${this.BASE_URL}/purchase-orders`, orderData);
  }

  getAllOrders(): Observable<any[]> {
  
    return this.http.get<any[]>(`${this.BASE_URL}/purchase-orders`);
  }

  getFilteredOrders(status: string, date: string | null): Observable<any[]> {
 
    let params = new HttpParams();

    if (status) params = params.set('status', status);
    if (date) params = params.set('date', date);

    return this.http.get<any[]>(`${this.BASE_URL}/history`, {
      params,
    });
  }

  downloadInvoice(orderId: number): Observable<Blob> {
  
    return this.http.get(
      `${this.BASE_URL}/purchase-orders/invoice/${orderId}`,
      { responseType: 'blob' } // important for file downloads
    );
  }

  getOrderById(id: number): Observable<any> {
  
    return this.http.get(`${this.BASE_URL}/purchase-orders/getorder/${id}`);
  }
  // Delete order
  deleteOrder(orderId: number) {
    return this.http.delete(`${this.BASE_URL}/purchase-orders/delete/${orderId}`);
  }

  // Update order
  updateOrder(orderId: number, orderData: any) {
    return this.http.put(`${this.BASE_URL}/purchase-orders/edit/${orderId}`, orderData);
  }

  downloadAllOrdersPdf(): Observable<Blob> {
    
    return this.http.get(`${this.BASE_URL}/purchase-orders/pdf-report`, {
 
      responseType: 'blob',
    });
  }

  // ✅ GET all products
  getAllProducts(): Observable<any> {
    return this.http.get<any>(`${this.BASE_URL}/products`);
  }

  // ✅ GET all raw materials
  getAllRawMaterials(): Observable<any> {
    return this.http.get<any>(`${this.BASE_URL}/raw-materials`,
    );
  }

  getDeliveryTrackingByOrderId(orderId: number): Observable<any> {
 
    return this.http.get<any>(`${this.BASE_URL}/orders/delivery-tracking/${orderId}`);
  }

  cancelOrder(orderId: number): Observable<any> {

    return this.http.put(`${this.BASE_URL}/purchase-orders/cancel/${orderId}`, null);
  }

  createPaymentSession(paymentData: any): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/payment/create-session`,
      paymentData
    );
  }

  verifyPaymentStatus(orderId: string): Observable<any> {
    return this.http.get(`https://sandbox.cashfree.com/pg/orders/${orderId}`, {
      headers: {
        'x-api-version': '2022-09-01',
        'x-client-id': 'YOUR_TEST_CLIENT_ID',
        'x-client-secret': 'YOUR_TEST_CLIENT_SECRET',
      },
    });
  }

  createReturnOrder(payload: any) {
    return this.http.post(`${this.BASE_URL}/orders/returnorder`, payload, {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // procurement.service.ts
  getAllSuppliers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.BASE_URL}/suppliers`);
  }


  getAllCustomers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.BASE_URL}/customers`);
  }

  createSupplier(supplier: any): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/suppliers`,
      supplier)
  }

  updateSupplier(id: number, supplier: any) {
    return this.http.put<any>(`${this.BASE_URL}/suppliers/${id}`, supplier);
  }

  deleteSupplier(id: number) {
    return this.http.delete(`${this.BASE_URL}/suppliers/${id}`);
  }

  uploadContract(supplierId: number, formData: FormData): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/suppliers/${supplierId}/upload-contract`,
      formData,
      { responseType: 'text' }
    );
  }

  downloadContract(supplierId: number): Observable<Blob> {
    return this.http.get(
      `${this.BASE_URL}/suppliers/${supplierId}/download-contract`,
      {
        responseType: 'blob',
      }
    );
  }

  // Generate contract API call
  generateContract(supplierId: number): Observable<Blob> {
    
    const url = `${this.BASE_URL}/suppliers/${supplierId}/generate-contract`;

    return this.http.get(url, {

      responseType: 'blob', // important for file downloads
    });
  }
}
