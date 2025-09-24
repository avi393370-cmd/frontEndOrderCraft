import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../services/auth.service';
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

      <!-- Page header -->
      <div class="mb-6">
        <h2 class="text-2xl font-semibold text-gray-800">
          {{ isEditMode ? 'Edit' : 'Add New' }} User
        </h2>
        <p class="text-gray-500">
          {{ isEditMode ? 'Update' : 'Create' }} user account and assign role
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- LEFT: form -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-xl shadow overflow-hidden">
            <div class="px-6 py-4 border-b">
              <h5 class="text-lg font-semibold text-gray-800 m-0">User Information</h5>
            </div>

            <div class="p-6">
              <form [formGroup]="userForm" (ngSubmit)="onSubmit()" class="space-y-6">

                <!-- Name + Email -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700">Full Name</label>
                    <input type="text" formControlName="name"
                           placeholder="Enter full name"
                           class="mt-1 block w-full h-12 rounded-lg border border-gray-300 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>
                    <p *ngIf="userForm.get('name')?.hasError('required') && userForm.get('name')?.touched"
                       class="text-red-500 text-xs mt-1">Name is required</p>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700">Email</label>
                    <input type="email" formControlName="email"
                           placeholder="Enter email address"
                           class="mt-1 block w-full h-12 rounded-lg border border-gray-300 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>
                    <p *ngIf="userForm.get('email')?.hasError('required') && userForm.get('email')?.touched"
                       class="text-red-500 text-xs mt-1">Email is required</p>
                    <p *ngIf="userForm.get('email')?.hasError('email') && userForm.get('email')?.touched"
                       class="text-red-500 text-xs mt-1">Please enter a valid email</p>
                  </div>
                </div>

                <!-- Role + Phone -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700">Role</label>
                    <select formControlName="role"
                            class="mt-1 block w-full h-12 rounded-lg border border-gray-300 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                      <option value="">-- Select Role --</option>
                      <option value="inventory_manager">Inventory Manager</option>
                      <option value="procurement_officer">Procurement Officer</option>
                      <option value="production_manager">Production Manager</option>
                      
                    </select>
                    <p *ngIf="userForm.get('role')?.hasError('required') && userForm.get('role')?.touched"
                       class="text-red-500 text-xs mt-1">Role is required</p>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700">Phone Number</label>
                    <input type="text" formControlName="phoneNumber"
                           placeholder="Enter phone number"
                           class="mt-1 block w-full h-12 rounded-lg border border-gray-300 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>
                  </div>
                </div>

                <!-- Password + Status only in create mode -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4" *ngIf="!isEditMode">
                  <div>
                    <label class="block text-sm font-medium text-gray-700">Password</label>
                    <div class="relative">
                      <input [type]="hidePassword ? 'password' : 'text'" formControlName="password"
                             placeholder="Enter password"
                             class="mt-1 block w-full h-12 rounded-lg border border-gray-300 px-3 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>
                      <button type="button" (click)="hidePassword = !hidePassword"
                              class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500">
                        <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
                      </button>
                    </div>
                    <p *ngIf="userForm.get('password')?.hasError('required') && userForm.get('password')?.touched"
                       class="text-red-500 text-xs mt-1">Password is required</p>
                    <p *ngIf="userForm.get('password')?.hasError('minlength') && userForm.get('password')?.touched"
                       class="text-red-500 text-xs mt-1">Password must be at least 8 characters</p>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700">Status</label>
                    <select formControlName="status"
                            class="mt-1 block w-full h-12 rounded-lg border border-gray-300 px-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="pending">Pending</option>
                    </select>
                  </div>
                </div>

                <!-- Address -->
                <div>
                  <label class="block text-sm font-medium text-gray-700">Address</label>
                  <textarea formControlName="address" rows="3" placeholder="Enter address"
                            class="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"></textarea>
                </div>

                <!-- Actions -->
                <div class="flex flex-col sm:flex-row gap-3 justify-end pt-6 border-t">
                  <button type="button" (click)="goBack()"
                          class="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50">
                    <mat-icon>arrow_back</mat-icon>
                    Cancel
                  </button>

                  <button type="submit"
                          [disabled]="userForm.invalid || isLoading"
                          class="inline-flex items-center justify-center gap-2 min-w-[160px] px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
                    <span *ngIf="isLoading" class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                    <mat-icon *ngIf="!isLoading">save</mat-icon>
                    {{ isLoading ? 'Saving...' : (isEditMode ? 'Update User' : 'Create User') }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- RIGHT: Role Permissions & Notes -->
        <div class="space-y-6">
          <div class="bg-white rounded-xl shadow overflow-hidden">
            <div class="px-6 py-4 border-b">
              <h5 class="text-lg font-semibold text-gray-800 m-0">Role Permissions</h5>
            </div>
            <div class="p-6">
              <ng-container *ngIf="userForm.get('role')?.value; else noRole">
                <h6 class="text-gray-800 font-semibold mb-3">
                  {{ getRoleDisplayName(userForm.get('role')?.value) }}
                </h6>
                <ul class="list-disc pl-5 space-y-2 text-sm text-gray-600">
                  <li *ngFor="let permission of getRolePermissions(userForm.get('role')?.value)">
                    {{ permission }}
                  </li>
                </ul>
              </ng-container>
              <ng-template #noRole>
                <div class="text-gray-500">Select a role to view permissions</div>
              </ng-template>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow overflow-hidden">
            <div class="px-6 py-4 border-b">
              <h5 class="text-lg font-semibold text-gray-800 m-0">Important Notes</h5>
            </div>
            <div class="p-6">
              <ul class="list-disc pl-5 space-y-2 text-sm text-gray-600">
                <li>Only Admin can create user accounts</li>
                <li>Admin cannot create supplier accounts</li>
                <li>Procurement Officers manage suppliers</li>
                <li>Each role has specific system permissions</li>
                <li>Users will receive login credentials via email</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class UserFormComponent implements OnInit {
    userForm: FormGroup;
  isEditMode = false;
  isLoading = false;
  hidePassword = true;
  userId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.userForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      role: ['', [Validators.required]],
      phoneNumber: [''],
      address: [''],
      password: ['', [Validators.required, Validators.minLength(8)]],
      status: ['active']
    });
  }

  ngOnInit(): void {
    this.userId = this.route.snapshot.paramMap.get('id');
    if (this.userId) {
      this.isEditMode = true;
      this.userForm.get('password')?.clearValidators();
      this.userForm.get('password')?.updateValueAndValidity();
      this.loadUser();
    }
  }

  private loadUser(): void {
    if (!this.userId) return;
    this.userService.getUser(this.userId).subscribe(user => {
      if (user) this.userForm.patchValue(user);
    });
  }

  onSubmit(): void {
    if (this.userForm.invalid) return;
    this.isLoading = true;
    const formData = this.userForm.value;

    const op$ = this.isEditMode
      ? this.userService.updateUser(this.userId!, formData)
      : this.userService.createUser(formData);

    op$.subscribe({
      next: () => {
        this.isLoading = false;
        alert(`User ${this.isEditMode ? 'updated' : 'created'} successfully!`);
        this.router.navigate(['/users']);
      },
      error: () => {
        this.isLoading = false;
        alert(`Failed to ${this.isEditMode ? 'update' : 'create'} user`);
      }
    });
  }

  // ✅ FIXED: These methods were missing
  goBack(): void {
    this.router.navigate(['/users']);
  }

  getRoleDisplayName(role: string): string {
    const roleMap: Record<string, string> = {
      inventory_manager: 'Inventory Manager',
      procurement_officer: 'Procurement Officer',
      production_manager: 'Production Manager',
   
    };
    return roleMap[role] || role;
  }

  getRolePermissions(role: string): string[] {
    const permissionsMap: Record<string, string[]> = {
      inventory_manager: [
        'Manage inventory items',
        'Track stock levels',
        'Generate inventory reports',
        'Set stock thresholds',
        'Handle stock adjustments'
      ],
      procurement_officer: [
        'Create and manage orders',
        'Manage suppliers',
        'Track order status',
        'Generate procurement reports',
        'Handle supplier relationships'
      ],
      production_manager: [
        'Create production schedules',
        'Assign production tasks',
        'Track production progress',
        'Generate production reports',
        'Manage production resources'
      ],
      accounts_manager: [
        'Track supplier payments',
        'Generate financial reports',
        'Monitor order finances',
        'Handle invoicing',
        'Financial oversight'
      ]
    };
    return permissionsMap[role] || [];
  }
}

