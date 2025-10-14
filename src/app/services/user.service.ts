import { inject, Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { User, Role, Address } from '../models/user.model';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private usersSubject = new BehaviorSubject<User[]>([]);
  public users$ = this.usersSubject.asObservable();

  private baseUrl: string = 'http://localhost:7000';
  http = inject(HttpClient);

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/api/admin/users`);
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
    return this.http.post<User>(`${this.baseUrl}/api/auth/register`, userData);
  }

  updateUser(id: string, userData: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/api/admin/users/${id}`, userData);
  }

  verifyUser(id: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/admin/users/${id}/approve`, {});
  }

  lockUser(id: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/admin/users/${id}/lock`, {});
  }

  unlockUser(id: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/admin/users/${id}/unlock`, {});
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/admin/users/${id}`);
  }

  // New methods for role management
  updateUserRole(userId: string, role: Role): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/api/admin/users/${userId}/role`, role);
  }

  getUserRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.baseUrl}/api/admin/roles`);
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

  getAdmins(): Observable<User[]> {
    return this.getUsersByRole('ROLE_ADMIN');
  }

  getRegularUsers(): Observable<User[]> {
    return this.getUsersByRole('ROLE_USER');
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
    return this.http.patch<User>(`${this.baseUrl}/api/admin/users/${userId}/status`, { isActive });
  }

  // Update user address
  updateUserAddress(userId: string, address: Address): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/api/admin/users/${userId}/address`, address);
  }

  // Search users by username or email
  searchUsers(query: string): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/api/admin/users/search?q=${query}`);
  }

  // Get users with pagination
  getUsersWithPagination(page: number, size: number): Observable<{ users: User[], total: number }> {
    return this.http.get<{ users: User[], total: number }>(
      `${this.baseUrl}/api/admin/users?page=${page}&size=${size}`
    );
  }

  // Refresh users list
  refreshUsers(): void {
    this.getUsers().subscribe(users => {
      this.usersSubject.next(users);
    });
  }
}