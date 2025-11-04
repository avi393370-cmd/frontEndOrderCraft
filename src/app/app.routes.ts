import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  { 
    path: 'login', 
    loadComponent: () => import('./components/auth/login/login.component').then(m => m.LoginComponent) 
  },
  { 
    path: 'register', 
    loadComponent: () => import('./components/auth/register/register.component').then(m => m.RegisterComponent) 
  },
  { 
    path: 'password-reset', 
    loadComponent: () => import('./components/auth/password-reset/password-reset.component').then(m => m.PasswordResetComponent) 
  },
 
  {
    path: '',
    loadComponent: () => import('./components/layout/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    canActivate: [authGuard], // Protects entire layout
    children: [
      { 
        path: '', 
        redirectTo: 'dashboard', 
        pathMatch: 'full' 
      },
      { 
        path: 'dashboard', 
        loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
        // No roleGuard - accessible to all authenticated users
    
      },
       { 
    path: 'access-denied', 
    loadComponent: () => import('./components/access-denied/access-denied.component').then(m => m.AccessDeniedComponent) 
      },
      {
        path: 'notifications',
        loadComponent: () => import('./components/notifications-page/notifications-page.component').then(m => m.NotificationsPageComponent)
      },
      { 
        path: 'profile', 
        loadComponent: () => import('./components/auth/profile/profile.component').then(m => m.ProfileComponent) 
      },
    
        { 
        path: 'inventory', 
        loadComponent: () => import('./components/inventory/inventory-list/inventory-list.component').then(m => m.InventoryListComponent), 
               canActivate: [roleGuard], // Additional role protection
        data: { roles: ['inventory_manager'] }

      },
      { 
        path: 'inventory-actions', 
        loadComponent: () => import('./components/inventory/inventory-actions/inventory-actions.component').then(m => m.InventoryActionsComponent) 
        , 
               canActivate: [roleGuard], // Additional role protection
        data: { roles: ['inventory_manager'] }
      },
      { 
        path: 'inventory-transactions', 
        loadComponent: () => import('./components/inventory/inventory-transactions/inventory-transactions.component').then(m => m.InventoryTransactionsComponent) 
        , 
               canActivate: [roleGuard], // Additional role protection
        data: { roles: ['inventory_manager'] }
      },
      { 
        path: 'orders', 
        loadComponent: () => import('./components/orders/order-list/order-list.component').then(m => m.OrderListComponent) ,
           canActivate: [roleGuard], // Additional role protection
        data: { roles: ['procurement_officer'] }
      },
      { 
        path: 'orders/add', 
        loadComponent: () => import('./components/orders/order-form/order-form.component').then(m => m.OrderFormComponent), 
           canActivate: [roleGuard], // Additional role protection
        data: { roles: ['procurement_officer'] }
      },
      { 
        path: 'orders/edit/:id', 
        loadComponent: () => import('./components/orders/order-form/order-form.component').then(m => m.OrderFormComponent) 
      },

      {
        path:'orders/track/:id',
        loadComponent:()=>import('./components/orders/track-order/track-order.component').then(m=>m.TrackOrderComponent)
      },
      { 
        path: 'suppliers', 
        loadComponent: () => import('./components/suppliers/supplier-list/supplier-list.component').then(m => m.SupplierListComponent),
           canActivate: [roleGuard], // Additional role protection
        data: { roles: ['procurement_officer'] } 
      },
      { 
        path: 'suppliers/add', 
        loadComponent: () => import('./components/suppliers/supplier-form/supplier-form.component').then(m => m.SupplierFormComponent),
        canActivate: [roleGuard], // Additional role protection
        data: { roles: ['procurement_officer'] }
      },
      { 
        path: 'suppliers/edit/:id', 
        loadComponent: () => import('./components/suppliers/supplier-form/supplier-form.component').then(m => m.SupplierFormComponent),
        canActivate: [roleGuard], // Additional role protection
        data: { roles: ['procurement_officer'] }
      },
      { 
        path: 'schedule-products', 
        loadComponent: () => import('./components/production/scheduled-products/scheduled-products.component').then(m => m.ScheduledProductsComponent) ,
         canActivate: [roleGuard], // Additional role protection
        data: { roles: ['production_manager'] }
      },
      { 
        path: 'production', 
        loadComponent: () => import('./components/production/productiondashboard/productiondashboard.component').then(m => m.ProductiondashboardComponent) ,
         canActivate: [roleGuard], // Additional role protection
        data: { roles: ['production_manager'] }
      },
      { 
        path: 'reports', 
        loadComponent: () => import('./components/reports/reports.component').then(m => m.ReportsComponent) 
      },
      { 
        path: 'users', 
        loadComponent: () => import('./components/users/user-list/user-list.component').then(m => m.UserListComponent),
        canActivate: [roleGuard], // Additional role protection
        data: { roles: ['admin'] }
      },
      { 
        path: 'users/add', 
        loadComponent: () => import('./components/users/user-form/user-form.component').then(m => m.UserFormComponent),
        canActivate: [roleGuard], // Additional role protection
        data: { roles: ['admin'] }
      },
      { 
        path: 'users/edit/:id', 
        loadComponent: () => import('./components/users/user-form/user-form.component').then(m => m.UserFormComponent),
        canActivate: [roleGuard], // Additional role protection
        data: { roles: ['admin'] }
      }
    ]
  },
  { 
    path: '**', 
    redirectTo: '' 
  }
];