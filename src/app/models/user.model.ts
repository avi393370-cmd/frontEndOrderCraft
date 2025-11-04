// models/user.model.ts
export interface User {
  user_id: number;
  username: string;
  email: string;
  isActive: boolean;
  approved:boolean;
  phoneno: number;
  last_login: string;
  role: Role; // Changed from roles[] to single Role object
  address?: Address;
  failedAttempts?: number;
  otp?: string;
  otpGeneratedAt?: string;
  accountLockedUntil?: string;
}

export interface Role {
  role_id: number;
  roleName: string; // This will be like "ROLE_ADMIN", "ROLE_USER", etc.
}

export interface Address {
  addressId: number;
  addressStreet: string;
  addressCity: string;
  addressState: string;
  addressPostalCode: string;
  addressCountry: string;
}

export interface JwtPayload {
  userId: number;
  roles: string[]; // JWT still contains roles array, but we'll map it to Role object
  sub: string;
  iat: number;
  exp: number;
}

export interface AuthResponse {
  user: User;
  token: string;
  type: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  phoneno: number;
  address?: Address;
}