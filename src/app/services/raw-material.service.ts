import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/environment';

@Injectable({
  providedIn: 'root'
})
export class RawMaterialService {

 http=inject(HttpClient)

  private url:string=environment.apiUrl


  getAllRawMaterials():Observable<any>{
    return this.http.get(`${this.url}/raw-materials`)
  }

  deleteRawMaterial(id:number):Observable<any>{
    return this.http.delete(`${this.url}/raw-materials/${id}`)
  }
}
