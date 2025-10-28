import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterModule } from '@angular/router';
import { InventoryService } from '../../services/inventory.service';
//import { OrderService } from '../../services/order.service';
import { SupplierService } from '../../services/supplier.service';
import { InventoryItem, InventoryReport } from '../../models/inventory.model';
import { Order, OrderSummary } from '../../models/order.model';
import { ProcurementService } from '../../services/procurement.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatProgressBarModule,
    RouterModule
  ],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 animate-fade-in">
      <div class="mb-8">
        <h2 class="text-3xl font-semibold text-gray-800 mb-2">Dashboard Overview</h2>
        <p class="text-gray-600">Welcome back! Here's what's happening with your inventory.</p>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <!-- Total Items Card -->
        <div class="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 p-6">
          <div class="flex items-center">
            <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center mr-4">
              <mat-icon class="text-white text-3xl">inventory</mat-icon>
            </div>
            <div>
              <h3 class="text-3xl font-bold text-gray-800">{{inventoryReport?.totalItems || 0}}</h3>
              <p class="text-gray-600 font-medium">Total Items</p>
            </div>
          </div>
        </div>

        <!-- Total Orders Card -->
        <div class="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 p-6">
          <div class="flex items-center">
            <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center mr-4">
              <mat-icon class="text-white text-3xl">shopping_cart</mat-icon>
            </div>
            <div>
              <h3 class="text-3xl font-bold text-gray-800">{{totalOrders || 0}}</h3>
              <p class="text-gray-600 font-medium">Total Orders</p>
            </div>
          </div>
        </div>

        <!-- Low Stock Items Card -->
        <div class="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 p-6">
          <div class="flex items-center">
            <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center mr-4">
              <mat-icon class="text-white text-3xl">warning</mat-icon>
            </div>
            <div>
              <h3 class="text-3xl font-bold text-gray-800">{{inventoryReport?.lowStockItems || 0}}</h3>
              <p class="text-gray-600 font-medium">Low Stock Items</p>
            </div>
          </div>
        </div>

        <!-- Inventory Value Card -->
        <div class="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 p-6">
          <div class="flex items-center">
            <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-600 to-cyan-800 flex items-center justify-center mr-4">
              <mat-icon class="text-white text-3xl">attach_money</mat-icon>
            </div>
            <div>
              <h3 class="text-3xl font-bold text-gray-800">{{(inventoryReport?.totalValue || 0) | currency:'INR'}}</h3>
              <p class="text-gray-600 font-medium">Inventory Value</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Charts and Quick Actions -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Recent Orders -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-xl shadow-md overflow-hidden">
            <div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-6 py-4">
              <h5 class="text-lg font-semibold">Recent Orders</h5>
            </div>
            <div class="p-6">
              <div class="overflow-x-auto">
                <table mat-table [dataSource]="recentOrders" class="w-full">
                  <ng-container matColumnDef="orderNumber">
                    <th mat-header-cell *matHeaderCellDef class="text-left font-medium text-gray-600 py-3">Order #</th>
                    <td mat-cell *matCellDef="let order" class="py-3">{{order.purchaseOrderId}}</td>
                  </ng-container>

                  <ng-container matColumnDef="supplier">
                    <th mat-header-cell *matHeaderCellDef class="text-left font-medium text-gray-600 py-3">Supplier | Customer</th>
                    <td mat-cell *matCellDef="let order" class="py-3">{{order.supplier.supplierName || order.customer.customerName}}</td>
                  </ng-container>

                  <ng-container matColumnDef="amount">
                    <th mat-header-cell *matHeaderCellDef class="text-left font-medium text-gray-600 py-3">Amount</th>
                    <td mat-cell *matCellDef="let order" class="py-3">{{order.totalAmount  | currency:'INR'}}</td>
                  </ng-container>

                  <ng-container matColumnDef="status">
                    <th mat-header-cell *matHeaderCellDef class="text-left font-medium text-gray-600 py-3">Status</th>
                    <td mat-cell *matCellDef="let order" class="py-3">
                      <span class="px-3 py-1 rounded-full text-xs font-medium" 
                            [class]="{
                              'bg-amber-100 text-amber-800': order.deliveryStatus.toLowerCase() === 'pending',
                              'bg-green-100 text-green-800': order.deliveryStatus.toLowerCase() === 'delivered',
                              'bg-red-100 text-red-800': order.deliveryStatus.toLowerCase() === 'cancelled'
                            }">
                        {{order.deliveryStatus | titlecase}}
                      </span>
                    </td>
                  </ng-container>

                  <ng-container matColumnDef="order-date">
                    <th mat-header-cell *matHeaderCellDef class="text-left font-medium text-gray-600 py-3">OrderDate</th>
                    <td mat-cell *matCellDef="let order" class="py-3">{{order.orderDate }}</td>
                  </ng-container>

                    <ng-container matColumnDef="expectedDelivery-date">
                    <th mat-header-cell *matHeaderCellDef class="text-left font-medium text-gray-600 py-3">ExpectedDelivery</th>
                    <td mat-cell *matCellDef="let order" class="py-3">{{order.expectedDelivery }}</td>
                  </ng-container>

                  <tr mat-header-row *matHeaderRowDef="displayedColumns" class="border-b"></tr>
                  <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="border-b hover:bg-gray-50"></tr>
                </table>
              </div>
              <div class="text-center mt-4">
                <button mat-button color="primary" routerLink="/orders" class="text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg font-medium">
                  View All Orders
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions and Low Stock Alerts -->
        <div class="space-y-6">
          <!-- Quick Actions -->
          <div class="bg-white rounded-xl shadow-md overflow-hidden">
            <div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-6 py-4">
              <h5 class="text-lg font-semibold">Quick Actions</h5>
            </div>
            <div class="p-6">
              <div class="flex flex-col space-y-3">
                <button mat-raised-button color="primary" routerLink="/inventory/add" 
                        class="justify-start h-12 rounded-lg font-medium">
                  <mat-icon class="mr-2">add</mat-icon>
                  Add Inventory Item
                </button>
                <button mat-raised-button color="accent" routerLink="/orders/add" 
                        class="justify-start h-12 rounded-lg font-medium">
                  <mat-icon class="mr-2">shopping_cart</mat-icon>
                  Create Order
                </button>
                <button mat-raised-button routerLink="/suppliers/add" 
                        class="justify-start h-12 rounded-lg font-medium">
                  <mat-icon class="mr-2">business</mat-icon>
                  Add Supplier
                </button>
                <button mat-raised-button routerLink="/reports" 
                        class="justify-start h-12 rounded-lg font-medium">
                  <mat-icon class="mr-2">assessment</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>
          </div>

          <!-- Low Stock Alerts -->
          <div class="bg-white rounded-xl shadow-md overflow-hidden">
            <div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-6 py-4">
              <h5 class="text-lg font-semibold">Low Stock Alerts</h5>
            </div>
            <div class="p-6">
              <div *ngIf="lowStockItems.length > 0; else noAlerts" class="max-h-72 overflow-y-auto">
                <div *ngFor="let item of lowStockItems" class="flex items-start py-4 border-b last:border-b-0">
                  <div class="mr-3 mt-1 text-amber-500">
                    <mat-icon>warning</mat-icon>
                  </div>
                  <div class="flex-1">
                    <h6 class="font-medium text-gray-800 mb-1">{{item.name}}</h6>
                    <p class="text-sm text-gray-600 mb-2">{{item.quantity}} units remaining</p>
                    <mat-progress-bar 
                      mode="determinate" 
                      [value]="(item.quantity / item.maxThreshold) * 100"
                      class="h-2 rounded"
                      color="warn">
                    </mat-progress-bar>
                  </div>
                </div>
              </div>
              <ng-template #noAlerts>
                <div class="text-center py-6 text-gray-500">
                  <mat-icon class="text-green-500 text-4xl mb-2">check_circle</mat-icon>
                  <p>All items are well stocked!</p>
                </div>
              </ng-template>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .animate-fade-in {
      animation: fadeIn 0.5s ease-in-out;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  inventoryReport: InventoryReport | null = null;
  orderSummary: OrderSummary | null = null;
  totalOrders!:number
  recentOrders: any[] = [];
  lowStockItems: InventoryItem[] = [];
  displayedColumns: string[] = ['orderNumber', 'supplier', 'status', 'order-date','expectedDelivery-date'];

  constructor(
    private inventoryService: InventoryService,
    private procurementService:ProcurementService,
  //  private orderService: OrderService,
    private supplierService: SupplierService
  ) {}

  ngOnInit(): void {
   // this.loadDashboardData();
  }

  // private loadDashboardData(): void {
  //   // Load inventory report
  //   this.inventoryService.getInventoryReport().subscribe(report => {
  //     this.inventoryReport = report;
  //   });

    // Load order summary
  //   this.orderService.getOrderSummary().subscribe(summary => {
  //     this.orderSummary = summary;
  //   });

  //   // Load recent orders
  //   this.procurementService.getAllOrders().subscribe(orders => {
  //     this.totalOrders=orders.length
  //     this.recentOrders = orders.slice(0, 5);
    
  //   });

  //   // Load low stock items
  //   this.inventoryService.getInventoryItems().subscribe(items => {
  //     this.lowStockItems = items
  //       .filter(item => item.quantity <= item.minThreshold)
  //       .slice(0, 3);
  //   });
  // }
}