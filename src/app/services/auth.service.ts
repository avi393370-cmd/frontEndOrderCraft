import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { User, LoginRequest, RegisterRequest, AuthResponse, JwtPayload, Role } from '../models/user.model';
import { environment } from '../../enviroments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private sessionTimeout: any;
  private readonly SESSION_TIMEOUT = 15 * 60 * 1000; // 15 minutes
  private readonly API_URL = environment.apiUrl

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadUserFromStorage();
    this.startSessionTimer();
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<{ token: string }>(`${this.API_URL}/auth/login`, credentials)
      .pipe(
        map(response => {
          // Extract user info from token and create AuthResponse
          const user = this.createUserFromToken(response.token);
          return {
            user: user,
            token: response.token,
            type: 'Bearer'
          };
        }),
        tap(authResponse => {
          this.setCurrentUser(authResponse.user, authResponse.token);
          this.startSessionTimer();
        })
      );
  }

  private createUserFromToken(token: string): User {
    const payload = this.decodeToken(token);
    
    console.log('Token payload:', payload);
    
    // Create user object from token payload
    const user: User = {
      user_id: payload.userId,
      username: payload.sub,
      email: `${payload.sub}@example.com`, // You might want to get this from a user profile endpoint
      isActive: true,
      approved:true,
      phoneno: 0, // You might want to get this from a user profile endpoint
      last_login: new Date().toISOString(),
      role: {
        role_id: this.getRoleIdFromRoleName(payload.roles[0]),
        roleName: payload.roles && payload.roles.length > 0 ? payload.roles[0] : 'ROLE_USER'
      }
    };
    
    return user;
  }

  private getRoleIdFromRoleName(roleName: string): number {
    // Map role names to IDs - adjust based on your backend
    const roleMap: { [key: string]: number } = {
      'ROLE_ADMIN': 1,
      'ROLE_PROCUREMENT_OFFICER': 2,
      'ROLE_PRODUCTION_MANAGER': 3,
      'ROLE_INVENTORY_MANAGER': 4,
      'ROLE_SUPPLIER':5

    };
    return roleMap[roleName] || 2; // Default to USER role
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



  // Get user role from token
  getRoleFromToken(): string | null {
    const token = this.getToken();
    if (!token) return null;
    
    try {
      const payload = this.decodeToken(token);
      return payload.roles && payload.roles.length > 0 ? payload.roles[0] : null;
    } catch {
      return null;
    }
  }

  // Get user roles array from token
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

  verifyOtp(email: string, otp: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.API_URL}/auth/verify-otp`, {
      email,
      otp
    });
  }

  resetPassword(email:string,newPassword:string):Observable<{message:string}>{
     return this.http.post<{message:string}>(`${this.API_URL}/auth/reset-password`,{email,newPassword});
  }

  // Profile Update - You might want to add a method to fetch full user profile
  getUserProfile(): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/auth/profile`);
  }

  updateProfile(userId: number, profileData: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.API_URL}/profile/${userId}`, profileData)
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