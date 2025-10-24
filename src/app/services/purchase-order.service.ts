import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PurchaseOrderService {

  http=inject(HttpClient)

  private url:string='http://localhost:7000/api/purchase-orders'

  getPurchaseOrdersHistory():Observable<any>{
    return this.http.get<any>(`${this.url}`)
  }
}
