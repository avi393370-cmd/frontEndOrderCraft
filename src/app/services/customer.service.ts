import {  HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Customer } from '../models/order.model';
import { environment } from '../../enviroments/environment';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {

 http=inject(HttpClient)
 baseUrl:string=environment.apiUrl
 getAllCustomers():Observable<Customer[]>{
  return this.http.get<Customer[]>(`${this.baseUrl}/customers`)
 }
}
