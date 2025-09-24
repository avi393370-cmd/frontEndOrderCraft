export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  lastLogin?: Date;
  phoneNumber?: string;
  address?: string;
}

export enum UserRole {
  ADMIN = 'admin',
  INVENTORY_MANAGER = 'inventory_manager',
  PROCUREMENT_OFFICER = 'procurement_officer',
  PRODUCTION_MANAGER = 'production_manager',
  ACCOUNTS_MANAGER = 'accounts_manager'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  LOCKED = 'locked',
  PENDING = 'pending'
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  phoneNumber?: string;
  address?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  expiresIn: number;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}