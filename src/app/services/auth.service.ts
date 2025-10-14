import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { User, LoginRequest, RegisterRequest, AuthResponse, JwtPayload, Role } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private sessionTimeout: any;
  private readonly SESSION_TIMEOUT = 15 * 60 * 1000; // 15 minutes
  private readonly API_URL = 'http://localhost:7000/api';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadUserFromStorage();
    this.startSessionTimer();
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/login`, credentials)
      .pipe(
        tap(response => {
          this.setCurrentUser(response.user, response.token);
          this.startSessionTimer();
        })
      );
  }

  register(userData: RegisterRequest): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/auth/register`, userData);
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
    this.clearSessionTimer();
    this.router.navigate(['/login']);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    try {
      const payload = this.decodeToken(token);
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp > currentTime;
    } catch {
      return false;
    }
  }

  // Role-based access control methods
  hasRole(roleName: string): boolean {
    const user = this.getCurrentUser();
    if (!user || !user.role) return false;
    
    return user.role.roleName === roleName;
  }

  hasAnyRole(roleNames: string[]): boolean {
    const user = this.getCurrentUser();
    if (!user || !user.role) return false;
    
    return roleNames.includes(user.role.roleName);
  }

  isAdmin(): boolean {
    return this.hasRole('ROLE_ADMIN');
  }

  isUser(): boolean {
    return this.hasRole('ROLE_USER');
  }

  // Get user role from token
  getRoleFromToken(): string | null {
    const token = this.getToken();
    if (!token) return null;
    
    try {
      const payload = this.decodeToken(token);
      // Assuming JWT contains roles array, take the first role
      return payload.roles && payload.roles.length > 0 ? payload.roles[0] : null;
    } catch {
      return null;
    }
  }

  // Get user roles array from token (for compatibility)
  getRolesFromToken(): string[] {
    const token = this.getToken();
    if (!token) return [];
    
    try {
      const payload = this.decodeToken(token);
      return payload.roles || [];
    } catch {
      return [];
    }
  }

  // Password Reset
  initiatePasswordReset(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.API_URL}/auth/forgot-password`, { email });
  }

  verifyOTPAndResetPassword(email: string, otp: string, newPassword: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.API_URL}/auth/reset-password`, {
      email,
      otp,
      newPassword
    });
  }

  // Profile Update
  updateProfile(userId: string, profileData: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.API_URL}/admin/users/${userId}`, profileData)
      .pipe(
        tap(updatedUser => {
          this.setCurrentUser(updatedUser, this.getToken() || '');
        })
      );
  }

  // Session Management
  resetSessionTimer(): void {
    if (this.isAuthenticated()) {
      this.startSessionTimer();
    }
  }

  private startSessionTimer(): void {
    this.clearSessionTimer();
    this.sessionTimeout = setTimeout(() => {
      this.logout();
    }, this.SESSION_TIMEOUT);
  }

  private clearSessionTimer(): void {
    if (this.sessionTimeout) {
      clearTimeout(this.sessionTimeout);
      this.sessionTimeout = null;
    }
  }

  private setCurrentUser(user: User, token: string): void {
    // If user doesn't have role but we have a token, create role from token
    if (!user.role && token) {
      try {
        const payload = this.decodeToken(token);
        if (payload.roles && payload.roles.length > 0) {
          // Create a Role object from the first role in JWT
          user.role = {
            role_id: 0, // This will be set by backend
            roleName: payload.roles[0]
          };
        }
      } catch (error) {
        console.error('Error decoding token for role:', error);
      }
    }
    
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('token', token);
    this.currentUserSubject.next(user);
  }

  private loadUserFromStorage(): void {
    const userStr = localStorage.getItem('currentUser');
    const token = localStorage.getItem('token');
    
    if (userStr && token && this.isAuthenticated()) {
      try {
        const user = JSON.parse(userStr);
        
        // If user doesn't have role but we have a token, create role from token
        if ((!user.role || !user.role.roleName) && token) {
          const roleFromToken = this.getRoleFromToken();
          if (roleFromToken) {
            user.role = {
              role_id: user.role?.role_id || 0,
              roleName: roleFromToken
            };
          }
        }
        
        this.currentUserSubject.next(user);
      } catch (error) {
        console.error('Error parsing user data from storage:', error);
        this.clearStorage();
      }
    } else {
      this.clearStorage();
    }
  }

  private decodeToken(token: string): JwtPayload {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join('')
    );
    
    return JSON.parse(jsonPayload);
  }

  private clearStorage(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
  }
}