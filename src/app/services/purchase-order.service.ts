import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/environment';

@Injectable({
  providedIn: 'root'
})
export class PurchaseOrderService {

  http=inject(HttpClient)

  private url:string=environment.apiUrl

  getPurchaseOrdersHistory():Observable<any>{
    return this.http.get<any>(`${this.url}/purchase-orders`)
  }
}
