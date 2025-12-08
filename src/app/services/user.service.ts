import { inject, Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { User, Role, Address } from '../models/user.model';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../enviroments/environment';
@Injectable({
  providedIn: 'root'
})
export class UserService {
  private usersSubject = new BehaviorSubject<User[]>([]);
  public users$ = this.usersSubject.asObservable();

  private baseUrl: string = environment.apiUrl

  http = inject(HttpClient);

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/admin/users`);
  }

  getUser(id: string): Observable<User | undefined> {
    return new Observable(observer => {
      const users = this.usersSubject.value;
      const user = users.find(u => u.user_id === parseInt(id));
      observer.next(user);
      observer.complete();
    });
  }

  createUser(userData: User): Observable<User> {
    return this.http.post<User>(`${this.baseUrl}/auth/register`, userData);
  }

  updateUser(id: string, userData: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/admin/users/${id}`, userData);
  }

  verifyUser(id: string): Observable<any> {
    return this.http.put(`${this.baseUrl}//admin/approve/${id}`, {});
  }

  lockUser(id: string): Observable<any> {
    return this.http.put(`${this.baseUrl}/admin/lock/${id}`, {});
  }

  unlockUser(id: string): Observable<any> {
    return this.http.put(`${this.baseUrl}/admin/unlock/${id}`, {});
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/admin/user/${id}`);
  }

  // New methods for role management
  updateUserRole(userId: string, role: Role): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/admin/users/${userId}/role`, role);
  }

  getUserRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.baseUrl}/admin/roles`);
  }

  // Helper methods for user filtering by role
  getUsersByRole(roleName: string): Observable<User[]> {
    return new Observable(observer => {
      this.getUsers().subscribe(users => {
        const filteredUsers = users.filter(user => 
          user.role && user.role.roleName === roleName
        );
        observer.next(filteredUsers);
        observer.complete();
      });
    });
  }


  // Method to check if user has specific role
  hasRole(user: User, roleName: string): boolean {
    return user.role ? user.role.roleName === roleName : false;
  }

  // Method to check if user has any of the specified roles
  hasAnyRole(user: User, roleNames: string[]): boolean {
    return user.role ? roleNames.includes(user.role.roleName) : false;
  }

  // Update user status (activate/deactivate)
  updateUserStatus(userId: string, isActive: boolean): Observable<User> {
    return this.http.patch<User>(`${this.baseUrl}/admin/users/${userId}/status`, { isActive });
  }

  // Update user address
  updateUserAddress(userId: string, address: Address): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/admin/users/${userId}/address`, address);
  }

  // Search users by username or email
  searchUsers(query: string): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/admin/users/search?q=${query}`);
  }

  // Get users with pagination
  getUsersWithPagination(page: number, size: number): Observable<{ users: User[], total: number }> {
    return this.http.get<{ users: User[], total: number }>(
      `${this.baseUrl}/admin/users?page=${page}&size=${size}`
    );
  }

  // Refresh users list
  refreshUsers(): void {
    this.getUsers().subscribe(users => {
      this.usersSubject.next(users);
    });
  }
}