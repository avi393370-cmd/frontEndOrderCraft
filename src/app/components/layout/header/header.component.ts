import { Component, Input, Output, EventEmitter, HostListener, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { User } from '../../../models/user.model';
import { AlertQueryService } from '../../../services/alert-query.service';
import { NotificationComponent } from '../../notification/notification.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule,NotificationComponent],
  template: `
    <!-- HEADER BAR -->
    <header class="sticky top-0 z-40 w-full bg-white shadow-md">
      <div class="mx-auto max-w-[1600px] px-4 md:px-6">
        <div class="flex h-16 items-center justify-between">
          <!-- Left: Sidebar Toggle + Title -->
          <div class="flex items-center gap-3">
            

            <h1 class="m-0 text-xl font-semibold text-blue-700 md:text-2xl">
              {{ pageTitle }}
            </h1>
          </div>

          <!-- Right: Actions -->
          <div class="relative flex items-center gap-2">
            <!-- Notifications Button -->
           
            <div class="relative">
            <app-notification></app-notification>
                  </div>
            <!-- User Button -->
            <div class="relative">
              <button
                type="button"
                class="inline-flex h-10 w-10 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
                (click)="toggleUserMenu($event)"
                [attr.aria-haspopup]="true"
                [attr.aria-expanded]="isUserMenuOpen"
              >
                <span class="material-icons text-gray-700">account_circle</span>
              </button>

              <!-- User Dropdown -->
              <div
                *ngIf="isUserMenuOpen"
                class="absolute right-0 mt-2 w-60 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg"
                (click)="$event.stopPropagation()"
              >
                <div class="border-b border-gray-200 px-4 py-3">
                  <strong class="block text-sm text-gray-800">{{ currentUser?.username }}</strong>
                  <small class="block text-xs text-gray-600">{{ currentUser?.email }}</small>
                  <small class="block text-xs font-medium text-blue-700">{{ getRoleDisplayName(currentUser?.role?.roleName) }}</small>
                </div>

                <button
                  type="button"
                  class="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                  [routerLink]="['/profile']"
                >
                  <span class="material-icons">account_circle</span>
                  Profile
                </button>

                <button
                  type="button"
                  class="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                >
                  <span class="material-icons">settings</span>
                  Settings
                </button>

                <div class="my-1 h-px bg-gray-200"></div>

                <button
                  type="button"
                  class="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                  (click)="logout()"
                >
                  <span class="material-icons">exit_to_app</span>
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  `
})
export class HeaderComponent implements OnInit{
  @Input() pageTitle = 'Dashboard';
  @Input() sidebarCollapsed = false;
  @Output() sidebarToggle = new EventEmitter<void>();

  currentUser: User | null = null;

  // dropdown state
  isNotificationsOpen = false;
  isUserMenuOpen = false;
  
  lowStockAlert:any

 

  constructor(private authService: AuthService) {
    this.authService.currentUser$.subscribe(user => (this.currentUser = user));
  }
  alertService=inject(AlertQueryService)
  ngOnInit(): void {
    this.loadLowStockAlert()
  }

  loadLowStockAlert(){
    this.alertService.getLowStock().subscribe({
      next:(data)=>{
        this.lowStockAlert=data
        console.log(this.lowStockAlert)
      },
      error:(err)=>{
        console.log(err)
      }
    })
  }

  // close dropdowns on outside click
  @HostListener('document:click')
  closeMenusOnOutsideClick(): void {
    this.isNotificationsOpen = false;
    this.isUserMenuOpen = false;
  }

  toggleNotifications(event: MouseEvent): void {
    event.stopPropagation();
    this.isNotificationsOpen = !this.isNotificationsOpen;
    // ensure only one is open at a time
    if (this.isNotificationsOpen) this.isUserMenuOpen = false;
  }

  toggleUserMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.isUserMenuOpen = !this.isUserMenuOpen;
    if (this.isUserMenuOpen) this.isNotificationsOpen = false;
  }

  onSidebarToggle(): void {
    this.sidebarToggle.emit();
  }

  logout(): void {
    this.authService.logout();
  }

  getRoleDisplayName(role: string | undefined): string {
    if (!role) return '';

    const roleMap: Record<string, string> = {
      ADMIN: 'Administrator',
      INVENTORY_MANAGER: 'Inventory Manager',
      PROCUREMENT_OFFICER: 'Procurement Officer',
      PRODUCTION_MANAGER: 'Production Manager',
     
    };
    return roleMap[role] || role.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }
}
