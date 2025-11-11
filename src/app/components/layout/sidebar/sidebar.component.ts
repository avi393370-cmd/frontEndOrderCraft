import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../services/auth.service';
import { User } from '../../../models/user.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule],
  template: `
    <div
      class="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 text-white flex flex-col transition-all duration-300"
      [ngClass]="isCollapsed ? 'w-16' : 'w-64'"
    >
      <!-- Header -->
      <div class="flex items-center justify-between p-4 border-b border-white/20">
        <div *ngIf="!isCollapsed" class="text-lg font-semibold">Inventory MS</div>
        <button mat-icon-button (click)="toggleSidebar()" class="text-white" aria-label="Toggle sidebar">
          <mat-icon>{{ isCollapsed ? 'menu' : 'menu_open' }}</mat-icon>
        </button>
      </div>

      <!-- Navigation -->
      <div class="flex-1 py-4">
        <nav class="flex flex-col space-y-1">
          <ng-container *ngIf="(currentUser$ | async) as currentUser">
            <!-- Dashboard -->
            <!-- <a
              routerLink="/dashboard"
              [routerLinkActive]="navItemActive"
              class="{{ navItemBase }}"
              *ngIf="canAccessDashboard(currentUser)"
            >
              <mat-icon>dashboard</mat-icon>
              <span *ngIf="!isCollapsed">Dashboard</span>
            </a> -->

            <!-- User Management (Admin only) -->
            <a
              routerLink="/users"
              [routerLinkActive]="navItemActive"
              class="{{ navItemBase }}"
              *ngIf="isAdmin(currentUser)"
            >
              <mat-icon>people</mat-icon>
              <span *ngIf="!isCollapsed">User Management</span>
            </a>

            <!-- Inventory -->
            <a
              routerLink="/inventory"
              [routerLinkActive]="navItemActive"
              class="{{ navItemBase }}"
              *ngIf="canAccessInventory(currentUser)"
            >
              <mat-icon>inventory</mat-icon>
              <span *ngIf="!isCollapsed">Inventory</span>
            </a>

            <a
              routerLink="inventory-actions"
              [routerLinkActive]="navItemActive"
              class="{{ navItemBase }}"
              *ngIf="canAccessInventoryActions(currentUser)"
            >
              <mat-icon>shopping-cart-icon</mat-icon>
              <span *ngIf="!isCollapsed">Order management</span>
            </a>

            <a
              routerLink="inventory-transactions"
              [routerLinkActive]="navItemActive"
              class="{{ navItemBase }}"
              *ngIf="canAccessInventoryTransactions(currentUser)"
            >
              <mat-icon>paid</mat-icon>
              <span *ngIf="!isCollapsed">Transactions</span>
            </a>

            <!-- Procurement Officer -->
            <a
              routerLink="/orders"
              [routerLinkActive]="navItemActive"
              class="{{ navItemBase }}"
              *ngIf="canAccessOrders(currentUser)"
            >
              <mat-icon>shopping_cart</mat-icon>
              <span *ngIf="!isCollapsed">Orders</span>
            </a>

            <a
              routerLink="/suppliers"
              [routerLinkActive]="navItemActive"
              class="{{ navItemBase }}"
              *ngIf="canAccessSuppliers(currentUser)"
            >
              <mat-icon>business</mat-icon>
              <span *ngIf="!isCollapsed">Suppliers</span>
            </a>

            <!-- Production Manager -->
            <a
              routerLink="/production"
              [routerLinkActive]="navItemActive"
              class="{{ navItemBase }}"
              *ngIf="canAccessProduction(currentUser)"
            >
              <mat-icon>precision_manufacturing</mat-icon>
              <span *ngIf="!isCollapsed">Production</span>
            </a>

            <!-- Reports (accessible by several roles, including admin) -->
            <!-- <a
              routerLink="/reports"
              [routerLinkActive]="navItemActive"
              class="{{ navItemBase }}"
              *ngIf="canAccessReports(currentUser)"
            >
              <mat-icon>assessment</mat-icon>
              <span *ngIf="!isCollapsed">Reports</span>
            </a> -->
          </ng-container>
        </nav>
      </div>

      <!-- Footer -->
      <div *ngIf="!isCollapsed" class="p-4 border-t border-white/20">
        <div class="flex items-center gap-3 mb-3" *ngIf="(currentUser$ | async) as currentUser">
          <mat-icon class="text-3xl text-white/70">account_circle</mat-icon>
          <div>
            <p class="text-sm font-medium">{{ currentUser?.username?.toUpperCase() }}</p>
            <p class="text-xs text-white/60">{{ getRoleDisplayName(currentUser?.role?.roleName?.replace("ROLE_","")) }}</p>
          </div>
        </div>
        <button
          mat-button
          (click)="logout()"
          class="w-full flex items-center gap-2 text-white/80 hover:bg-white/10 hover:text-white rounded-md px-3 py-2 transition"
        >
          <mat-icon>exit_to_app</mat-icon>
          Logout
        </button>
      </div>
    </div>
  `
})

export class SidebarComponent {
  @Input() isCollapsed = false;
  @Output() sidebarToggle = new EventEmitter<boolean>();

  // Use async pipe to avoid manual subscriptions & potential leaks
  currentUser$: Observable<User | null> = this.authService.currentUser$;

  // Centralized, consistent classes for nav items
  readonly navItemBase =
    'flex items-center gap-3 px-4 py-2 rounded-md text-white/80 hover:bg-white/10 hover:text-white transition';
  readonly navItemActive = 'bg-white/20 text-white font-medium';

  constructor(private authService: AuthService) {}

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
    this.sidebarToggle.emit(this.isCollapsed);
  }

  logout(): void {
    this.authService.logout();
  }

  // ----- Role helpers -----
  isAdmin(user: User | null): boolean {
   
    return user?.role.roleName.toLowerCase().replace('role_','') === 'admin';
  }

 canAccessDashboard(user: User | null): boolean {
    return user?.role.roleName.toLowerCase().replace('role_','') !== 'admin'
}

  canAccessInventory(user: User | null): boolean {
    return user?.role.roleName.toLowerCase().replace('role_','') === 'inventory_manager' 
  }

  canAccessOrders(user: User | null): boolean {
    return user?.role.roleName.toLowerCase().replace('role_','') === 'procurement_officer' 
  }

  canAccessSuppliers(user: User | null): boolean {
    return user?.role.roleName.toLowerCase().replace('role_','') === 'procurement_officer' 
  }

  canAccessProduction(user: User | null): boolean {
    return user?.role.roleName.toLowerCase().replace('role_','') === 'production_manager'
  }

  canAccessInventoryActions(user:User | null):boolean{
    return user?.role.roleName.toLowerCase().replace('role_','')==='inventory_manager'
  }

   canAccessInventoryTransactions(user:User | null):boolean{
    return user?.role.roleName.toLowerCase().replace('role_','')==='inventory_manager'
  }

  canAccessReports(user: User | null): boolean {
    // Reports accessible by inventory managers, procurement officers, production managers, accounts managers, and admins
    const userRole=user?.role.roleName.toLowerCase().replace('role_','')
    return (

      userRole === 'inventory_manager' ||
      userRole === 'procurement_officer' ||
      userRole === 'production_manager' 
    
    );
  }

  getRoleDisplayName(role: string | undefined): string {
    if (!role?.toLowerCase().replace('role_','')) return '';
    const roleMap: Record<string, string> = {
      admin: 'Administrator',
      inventory_manager: 'Inventory Manager',
      procurement_officer: 'Procurement Officer',
      production_manager: 'Production Manager',
      accounts_manager: 'Accounts Manager'
    };
    return roleMap[role] || role.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }
}
