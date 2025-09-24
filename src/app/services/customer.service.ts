import {  HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Customer } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {

 http=inject(HttpClient)
 baseUrl:string='http://localhost:7000'
 getAllCustomers():Observable<Customer[]>{
  return this.http.get<Customer[]>(`${this.baseUrl}/api/customers`)
 }
}
