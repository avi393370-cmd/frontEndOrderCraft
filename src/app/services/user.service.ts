import { inject, Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { User, UserRole, UserStatus } from '../models/user.model';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private usersSubject = new BehaviorSubject<User[]>([]);
  public users$ = this.usersSubject.asObservable();

  private baseUrl:string='http://localhost:7000'

  http=inject(HttpClient)

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/api/admin/users`);
  }

  getUser(id: string): Observable<User | undefined> {
    return new Observable(observer => {
      const users = this.usersSubject.value;
      const user = users.find(u => u.id === id);
      observer.next(user);
      observer.complete();
    });
  }

  createUser(userData:User): Observable<User> {
    return  this.http.post<User>(`${this.baseUrl}/api/auth/register`,userData)
   
    };
  
  updateUser(id: string, userData: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/api/admin/users/${id}`,userData)
  }

  verifyUser(id:string){
    return this.http.post(`${this.baseUrl}/api/admin/users/${id}/approve`,{})
  }

  lockUser(id:string){
    return this.http.post(`${this.baseUrl}/api/admin/users/${id}/lock`,{})
  }

  unlockUser(id:string){
    return this.http.post(`${this.baseUrl}/api/admin/users/${id}/unlock`,{})
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/admin/users/${id}`)
  }


}
