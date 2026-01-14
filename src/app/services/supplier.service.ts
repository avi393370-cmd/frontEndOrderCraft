import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SupplierRequest, SupplierResponse, ContractUploadResponse } from '../models/supplier.model';
import { environment } from '../../enviroments/environment';

@Injectable({
  providedIn: 'root'
})
export class SupplierService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getSuppliers(): Observable<SupplierResponse[]> {
    return this.http.get<SupplierResponse[]>(`${this.apiUrl}/suppliers`);
  }

  getSupplierById(id: number): Observable<SupplierResponse> {
    return this.http.get<SupplierResponse>(`${this.apiUrl}/suppliers/${id}`);
  }

  createSupplier(supplier: SupplierRequest): Observable<SupplierResponse> {
    return this.http.post<SupplierResponse>(`${this.apiUrl}/suppliers`, supplier);
  }

  updateSupplier(id: number, supplier: SupplierRequest): Observable<SupplierResponse> {
    return this.http.put<SupplierResponse>(`${this.apiUrl}/suppliers${id}`, supplier);
  }

  deleteSupplier(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/suppliers/${id}`);
  }

  // Contract upload methods
  uploadContract(supplierId: number, file: File): Observable<ContractUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ContractUploadResponse>(`${this.apiUrl}/suppliers/${supplierId}/upload-contract`, formData);
  }

  downloadContract(supplierId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/suppliers/${supplierId}/download-contract`, {
      responseType: 'blob'
    });
  }

  generateContract(supplierId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/suppliers/${supplierId}/generate-contract`, {
      responseType: 'blob'
    });
  }
}