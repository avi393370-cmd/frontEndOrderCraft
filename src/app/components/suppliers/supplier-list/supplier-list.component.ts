import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SupplierService } from '../../../services/supplier.service';
import { AuthService } from '../../../services/auth.service';
import { Supplier, SupplierStatus } from '../../../models/supplier.model';

@Component({
  selector: 'app-supplier-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatIconModule
  ],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
  <!-- Page header -->
  <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
    <div>
      <h2 class="text-3xl font-semibold text-gray-800">Supplier Management</h2>
      <p class="text-gray-500">Manage your supplier relationships and contacts</p>
    </div>

    <ng-container *ngIf="canManageSuppliers(); else readOnlyInfo">
      <a routerLink="/suppliers/add"
         class="inline-flex items-center gap-3 h-12 px-5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition">
        <mat-icon>add</mat-icon>
        <span>Add New Supplier</span>
      </a>
    </ng-container>
    <ng-template #readOnlyInfo>
      <div class="text-center px-4 py-3 rounded-md bg-gray-50 border border-gray-200">
        <small class="text-gray-500">Only Procurement Officers can manage suppliers</small>
      </div>
    </ng-template>
  </div>

  <!-- Filters -->
  <div class="bg-white rounded-xl shadow mb-6 p-6">
    <div class="grid grid-cols-1 md:grid-cols-12 gap-6">
      <!-- Search -->
      <div class="md:col-span-4">
        <input [(ngModel)]="searchTerm" (input)="applyFilter()" 
               type="text" placeholder="Search by name or contact"
               class="w-full rounded-lg border-gray-300 border-1 focus:ring-blue-500 focus:border-blue-500 py-3 px-4" />
      </div>

      <!-- Status filter -->
      <div class="md:col-span-3">
        <select [(ngModel)]="selectedStatus" (change)="applyFilter()"
                class="w-full rounded-lg border-gray-300 border-1 focus:ring-blue-500 focus:border-blue-500 py-3 px-4">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="blacklisted">Blacklisted</option>
          <option value="pending_approval">Pending Approval</option>
        </select>
      </div>

      <!-- Rating filter -->
      <div class="md:col-span-3">
        <select [(ngModel)]="selectedRating" (change)="applyFilter()"
                class="w-full rounded-lg border-gray-300 border-1 focus:ring-blue-500 focus:border-blue-500 py-3 px-4">
          <option value="">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4+ Stars</option>
          <option value="3">3+ Stars</option>
          <option value="2">2+ Stars</option>
        </select>
      </div>

      <!-- Clear button -->
      <div class="md:col-span-2 flex items-end">
        <button (click)="clearFilters()" 
                class="w-full h-12 flex items-center justify-center gap-3 rounded-lg bg-gray-100 hover:bg-gray-200 transition text-gray-600 font-medium">
          <mat-icon>clear</mat-icon>
          <span>Clear Filters</span>
        </button>
      </div>
    </div>
  </div>

  <!-- Table -->
  <div class="bg-white rounded-xl shadow overflow-x-auto">
    <div class="px-6 py-4 border-b">
      <h5 class="text-lg font-semibold text-gray-800">Suppliers ({{ filteredSuppliers.length }})</h5>
    </div>
    <table class="min-w-full text-sm text-left">
      <thead class="bg-gray-50">
        <tr class="text-sm text-gray-600">
          <th class="px-6 py-3">Supplier Name</th>
          <th class="px-6 py-3">Contact</th>
          <th class="px-6 py-3">Location</th>
          <th class="px-6 py-3">Payment Terms</th>
          <th class="px-6 py-3">Rating</th>
          <th class="px-6 py-3">Status</th>
          <th class="px-6 py-3">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let supplier of filteredSuppliers" class="border-b hover:bg-gray-50">
          <td class="px-6 py-3">
            <strong class="text-gray-800">{{ supplier.name }}</strong>
            <div class="text-xs text-gray-500">{{ supplier.contactPerson }}</div>
          </td>
          <td class="px-6 py-3">
            <div class="text-gray-800">{{ supplier.email }}</div>
            <div class="text-xs text-gray-500">{{ supplier.phoneNumber }}</div>
          </td>
          <td class="px-6 py-3">
            <div>{{ supplier.city }}, {{ supplier.state }}</div>
            <div class="text-xs text-gray-500">{{ supplier.country }}</div>
          </td>
          <td class="px-6 py-3">{{ supplier.paymentTerms }}</td>
          <td class="px-6 py-3">
            <div class="flex items-center gap-1">
              <ng-container *ngFor="let star of getStarArray(supplier.rating)">
                <mat-icon [ngClass]="star ? 'text-yellow-400' : 'text-gray-300'">
                  {{ star ? 'star' : 'star_border' }}
                </mat-icon>
              </ng-container>
              <span class="text-xs text-gray-600">({{ supplier.rating }}/5)</span>
            </div>
          </td>
          <td class="px-6 py-3">
            <span class="px-3 py-1 rounded-full text-xs font-semibold uppercase"
                  [ngClass]="{
                    'bg-green-100 text-green-700': supplier.status.toLowerCase() === 'active',
                    'bg-gray-100 text-gray-700': supplier.status.toLowerCase() === 'inactive',
                    'bg-red-100 text-red-700': supplier.status.toLowerCase() === 'blacklisted',
                    'bg-amber-100 text-amber-800': supplier.status.toLowerCase() === 'pending_approval'
                  }">
              {{ getStatusDisplayName(supplier.status) }}
            </span>
          </td>
          <td class="px-6 py-3">
            <div class="flex gap-3">
              <a *ngIf="canManageSuppliers()" [routerLink]="['/suppliers/edit', supplier.id]"
                 class="text-blue-600 hover:text-blue-800" title="Edit">
                <mat-icon>edit</mat-icon>
              </a>
              <button *ngIf="canManageSuppliers()" (click)="toggleSupplierStatus(supplier)"
                      class="text-yellow-600 hover:text-yellow-800" 
                      [title]="supplier.status.toLowerCase() === 'active' ? 'Deactivate' : 'Activate'">
                <mat-icon>{{ supplier.status.toLowerCase() === 'active' ? 'block' : 'check_circle' }}</mat-icon>
              </button>
              <button *ngIf="canManageSuppliers()" (click)="deleteSupplier(supplier)"
                      class="text-red-600 hover:text-red-800" title="Delete">
                <mat-icon>delete</mat-icon>
              </button>
              <button *ngIf="!canManageSuppliers()" title="View">
                <mat-icon class="text-gray-600">visibility</mat-icon>
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

  `
})
export class SupplierListComponent implements OnInit {
  suppliers: Supplier[] = [];
  filteredSuppliers: Supplier[] = [];
  searchTerm = '';
  selectedStatus = '';
  selectedRating = '';

  constructor(
    private supplierService: SupplierService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadSuppliers();
  }

  canManageSuppliers(): boolean {
    const currentUser = this.authService.getCurrentUser();
    return currentUser?.role.toLowerCase() === 'procurement_officer' || currentUser?.role.toLowerCase() === 'admin';
  }

  private loadSuppliers(): void {
    this.supplierService.getSuppliers().subscribe(suppliers => {
      this.suppliers = suppliers;
      this.filteredSuppliers = suppliers;
    });
  }

  applyFilter(): void {
    this.filteredSuppliers = this.suppliers.filter(supplier => {
      const matchesSearch = !this.searchTerm ||
        supplier.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        supplier.contactPerson.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        supplier.email.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesStatus = !this.selectedStatus || supplier.status.toLowerCase() === this.selectedStatus;
      const matchesRating = !this.selectedRating || supplier.rating >= parseInt(this.selectedRating, 10);

      return matchesSearch && matchesStatus && matchesRating;
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.selectedRating = '';
    this.filteredSuppliers = this.suppliers;
  }

  toggleSupplierStatus(supplier: Supplier): void {
    const newStatus = supplier.status.toLowerCase() === 'active' ? 'inactive' : 'active';
    this.supplierService.updateSupplier(supplier.id.toString(), { status: newStatus as SupplierStatus }).subscribe(() => {
      this.loadSuppliers();
    });
  }

  deleteSupplier(supplier: Supplier): void {
    if (confirm('Delete ' + supplier.name + '?')) {
      this.supplierService.deleteSupplier(supplier.id.toString()).subscribe(() => {
        this.loadSuppliers();
      });
    }
  }

  getStatusDisplayName(status: string): string {
    const map: Record<string, string> = {
      ACTIVE: 'Active',
      INACTIVE: 'Inactive',
      BLACKLISTED: 'Blacklisted',
      PENDING_APPROVAL: 'Pending Approval'
    };
    return map[status] || status;
  }

  getStarArray(rating: number): boolean[] {
    return Array.from({ length: 5 }, (_, i) => i < rating);
  }
}
