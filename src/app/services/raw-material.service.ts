import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RawMaterialService {

 http=inject(HttpClient)

  private url:string='http://localhost:7000/api/raw-materials'


  getAllRawMaterials():Observable<any>{
    return this.http.get(`${this.url}`)
  }

  deleteRawMaterial(id:number):Observable<any>{
    return this.http.delete(`${this.url}/${id}`)
  }
}
