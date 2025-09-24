import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UserService } from '../../../services/user.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatIconModule,
    MatSnackBarModule
  ],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <!-- Header -->
      <div class="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 class="text-2xl font-semibold text-gray-800">User Management</h2>
          <p class="text-gray-500">Manage system users and their access permissions</p>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div class="rounded-xl shadow bg-white p-5 flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white">
            <mat-icon class="text-3xl">people</mat-icon>
          </div>
          <div>
            <h3 class="text-3xl font-bold text-gray-800">{{users.length}}</h3>
            <p class="text-gray-600 font-medium">Total Users</p>
          </div>
        </div>

        <div class="rounded-xl shadow bg-white p-5 flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center text-white">
            <mat-icon class="text-3xl">check_circle</mat-icon>
          </div>
          <div>
            <h3 class="text-3xl font-bold text-gray-800">{{getActiveUsersCount()}}</h3>
            <p class="text-gray-600 font-medium">Active Users</p>
          </div>
        </div>

        <div class="rounded-xl shadow bg-white p-5 flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white">
            <mat-icon class="text-3xl">admin_panel_settings</mat-icon>
          </div>
          <div>
            <h3 class="text-3xl font-bold text-gray-800">{{getAdminUsersCount()}}</h3>
            <p class="text-gray-600 font-medium">Administrators</p>
          </div>
        </div>

        <div class="rounded-xl shadow bg-white p-5 flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-600 to-cyan-800 flex items-center justify-center text-white">
            <mat-icon class="text-3xl">schedule</mat-icon>
          </div>
          <div>
            <h3 class="text-3xl font-bold text-gray-800">{{getPendingUsersCount()}}</h3>
            <p class="text-gray-600 font-medium">Pending Approval</p>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="rounded-xl shadow bg-white mb-6 p-6">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <!-- Search -->
          <div class="relative">
            <input type="text" [(ngModel)]="searchTerm" (input)="applyFilter()"
                   placeholder="Search by name or email"
                   class="w-full border rounded-lg px-4 py-3 pl-10 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            <mat-icon class="absolute left-3 top-3.5 text-gray-400">search</mat-icon>
          </div>

          <!-- Role -->
          <select [(ngModel)]="selectedRole" (change)="applyFilter()"
                  class="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            <option value="">All Roles</option>
            <option value="admin">Administrator</option>
            <option value="inventory_manager">Inventory Manager</option>
            <option value="procurement_officer">Procurement Officer</option>
            <option value="production_manager">Production Manager</option>
          </select>

          <!-- Status -->
          <select [(ngModel)]="selectedStatus" (change)="applyFilter()"
                  class="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="locked">Locked</option>
            <option value="pending">Pending</option>
          </select>

          <!-- Clear -->
          <button (click)="clearFilters()"
                  class="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-lg inline-flex items-center justify-center gap-2">
            <mat-icon>clear</mat-icon>
            Clear
          </button>
        </div>
      </div>

      <!-- Table -->
      <div class="rounded-xl shadow bg-white overflow-hidden">
        <div class="px-6 py-4 border-b">
          <h5 class="text-lg font-semibold text-gray-800 m-0">System Users ({{filteredUsers.length}})</h5>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full text-sm text-left">
            <thead class="bg-gray-50 text-gray-600 font-medium border-b">
              <tr>
                <th class="px-6 py-3">User</th>
                <th class="px-6 py-3">Role</th>
                <th class="px-6 py-3">Status</th>
                <th class="px-6 py-3">Last Login</th>
                <th class="px-6 py-3">Created</th>
                <th class="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of filteredUsers" class="border-b hover:bg-gray-50">
                <!-- User -->
                <td class="px-6 py-3 flex items-center gap-3">
                  <div class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <mat-icon class="text-gray-500">account_circle</mat-icon>
                  </div>
                  <div>
                    <div class="font-medium text-gray-800">{{user.name}}</div>
                    <div class="text-gray-500 text-xs">{{user.email}}</div>
                  </div>
                </td>

                <!-- Role -->
                <td class="px-6 py-3">{{getRoleDisplayName(user.role)}}</td>

                <!-- Status -->
                <td class="px-6 py-3">
                  <span class="px-3 py-1 rounded-full text-xs font-medium"
                        [class]="
                          user.status.toLowerCase() === 'active'   ? 'status-active'   :
                          user.status.toLowerCase() === 'inactive' ? 'status-inactive' :
                          user.status.toLowerCase() === 'locked'   ? 'status-locked'   :
                          'status-pending'
                        ">
                    {{getStatusDisplayName(user.status)}}
                  </span>
                </td>

                <!-- Last Login -->
                <td class="px-6 py-3">
                  <ng-container *ngIf="user.lastLogin; else noLogin">
                    {{user.lastLogin | date:'medium'}}
                  </ng-container>
                  <ng-template #noLogin><span class="text-gray-500">Never</span></ng-template>
                </td>

                <!-- Created -->
                <td class="px-6 py-3">{{user.createdAt | date:'mediumDate'}}</td>

                <!-- Actions -->
                <td class="px-6 py-3 flex items-center gap-2">
                  <!-- Edit -->
                  <button class="text-blue-600 hover:text-blue-800 hover:cursor-pointer" [routerLink]="['/users/edit', user.id]">
                    <mat-icon>edit</mat-icon>
                  </button>

                  <!-- Verify -->
                  <button *ngIf="user.status.toLowerCase() === 'pending'" 
                          class="text-yellow-600 hover:text-yellow-800 hover:cursor-pointer" 
                          (click)="verifyUser(user.id)">
                    <mat-icon>verified</mat-icon>
                  </button>

                  <!-- Lock -->
                  <button *ngIf="user.status.toLowerCase() === 'active'" 
                          class="text-indigo-600 hover:text-indigo-800 hover:cursor-pointer" 
                          (click)="lockUser(user.id)">
                    <mat-icon>lock</mat-icon>
                  </button>

                  <!-- Unlock -->
                  <button *ngIf="user.status.toLowerCase() === 'locked'" 
                          class="text-indigo-600 hover:text-indigo-800 hover:cursor-pointer" 
                          (click)="unlockUser(user.id)">
                    <mat-icon>lock_open</mat-icon>
                  </button>

                  <!-- Delete -->
                  <button class="text-red-600 hover:text-red-800 hover:cursor-pointer" (click)="deleteUser(user)">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .status-active { background: rgba(76,175,80,0.1); color:#4caf50; }
    .status-inactive { background: rgba(158,158,158,0.1); color:#9e9e9e; }
    .status-locked { background: rgba(244,67,54,0.1); color:#f44336; }
    .status-pending { background: rgba(255,152,0,0.1); color:#ff9800; }
  `]
})
export class UserListComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  searchTerm = '';
  selectedRole = '';
  selectedStatus = '';

  constructor(private userService: UserService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  private loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.filteredUsers = data;
      },
      error: (err) => console.error(err)
    });
  }

  applyFilter(): void {
    const q = this.searchTerm.trim().toLowerCase();
    this.filteredUsers = this.users.filter(user =>
      (!q || user.name.toLowerCase().includes(q) || user.email.toLowerCase().includes(q)) &&
      (!this.selectedRole || user.role.toLowerCase() === this.selectedRole) &&
      (!this.selectedStatus || user.status.toLowerCase() === this.selectedStatus)
    );
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedRole = '';
    this.selectedStatus = '';
    this.filteredUsers = [...this.users];
  }

  verifyUser(id: string): void {
    this.userService.verifyUser(id).subscribe({
      next: () => {
        this.snackBar.open('User verified successfully', 'Close', { duration: 3000 });
        this.loadUsers();
      },
      error: () => this.snackBar.open('Error verifying user', 'Close', { duration: 3000 })
    });
  }

  lockUser(id: string): void {
    this.userService.lockUser(id).subscribe({
      next: () => {
        this.snackBar.open('User locked successfully', 'Close', { duration: 3000 });
        this.loadUsers();
      },
      error: () => this.snackBar.open('Error locking user', 'Close', { duration: 3000 })
    });
  }

  unlockUser(id: string): void {
    this.userService.unlockUser(id).subscribe({
      next: () => {
        this.snackBar.open('User unlocked successfully', 'Close', { duration: 3000 });
        this.loadUsers();
      },
      error: () => this.snackBar.open('Error unlocking user', 'Close', { duration: 3000 })
    });
  }

  deleteUser(user: User): void {
    if (confirm(`Are you sure you want to delete ${user.name}?`)) {
      this.userService.deleteUser(user.id).subscribe({
        next: () => {
          this.snackBar.open('User deleted successfully', 'Close', { duration: 3000 });
          this.loadUsers();
        },
        error: () => this.snackBar.open('Failed to delete user', 'Close', { duration: 3000 })
      });
    }
  }

  getActiveUsersCount(): number {
    return this.users.filter(u => u.status.toLowerCase() === 'active').length;
  }

  getAdminUsersCount(): number {
    return this.users.filter(u => u.role.toLowerCase() === 'admin').length;
  }

  getPendingUsersCount(): number {
    return this.users.filter(u => u.status.toLowerCase() === 'pending').length;
  }

  getRoleDisplayName(role: string): string {
    const roleMap: Record<string, string> = {
      ADMIN: 'Administrator',
      INVENTORY_MANAGER: 'Inventory Manager',
      PROCUREMENT_OFFICER: 'Procurement Officer',
      PRODUCTION_MANAGER: 'Production Manager'
    };
    return roleMap[role.toUpperCase()] || role;
  }

  getStatusDisplayName(status: string): string {
    const statusMap: Record<string, string> = {
      ACTIVE: 'Active',
      INACTIVE: 'Inactive',
      LOCKED: 'Locked',
      PENDING: 'Pending'
    };
    return statusMap[status.toUpperCase()] || status;
  }
}
