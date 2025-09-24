import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

      <!-- Page header -->
      <div class="mb-6">
        <h2 class="text-2xl font-semibold text-gray-800">Reports & Analytics</h2>
        <p class="text-gray-500">Generate comprehensive reports and analyze business performance</p>
      </div>

      <!-- Tabs -->
      <div class="bg-white rounded-xl shadow">
        <div class="flex border-b overflow-x-auto">
          <button
            class="px-6 py-3 text-sm font-medium whitespace-nowrap border-b-2 border-transparent hover:text-blue-600"
            [class.border-blue-600]="activeTab === 'inventory'"
            [class.text-blue-600]="activeTab === 'inventory'"
            (click)="activeTab = 'inventory'">
            Inventory Reports
          </button>
          <button
            class="px-6 py-3 text-sm font-medium whitespace-nowrap border-b-2 border-transparent hover:text-blue-600"
            [class.border-blue-600]="activeTab === 'orders'"
            [class.text-blue-600]="activeTab === 'orders'"
            (click)="activeTab = 'orders'">
            Order Reports
          </button>
          <button
            class="px-6 py-3 text-sm font-medium whitespace-nowrap border-b-2 border-transparent hover:text-blue-600"
            [class.border-blue-600]="activeTab === 'suppliers'"
            [class.text-blue-600]="activeTab === 'suppliers'"
            (click)="activeTab = 'suppliers'">
            Supplier Reports
          </button>
          <button
            class="px-6 py-3 text-sm font-medium whitespace-nowrap border-b-2 border-transparent hover:text-blue-600"
            [class.border-blue-600]="activeTab === 'production'"
            [class.text-blue-600]="activeTab === 'production'"
            (click)="activeTab = 'production'">
            Production Reports
          </button>
          <button
            class="px-6 py-3 text-sm font-medium whitespace-nowrap border-b-2 border-transparent hover:text-blue-600"
            [class.border-blue-600]="activeTab === 'custom'"
            [class.text-blue-600]="activeTab === 'custom'"
            (click)="activeTab = 'custom'">
            Custom Reports
          </button>
        </div>

        <!-- Inventory Reports -->
        <div *ngIf="activeTab === 'inventory'" class="p-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- Stock Level Report -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>inventory</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Stock Level Report</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Current inventory levels across all categories</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>

            <!-- Low Stock Alert -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>trending_down</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Low Stock Alert</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Items below minimum threshold levels</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>

            <!-- Inventory Valuation -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-600 to-cyan-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>assessment</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Inventory Valuation</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Total inventory value and cost analysis</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>

            <!-- Inventory Movement -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-600 to-indigo-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>sync</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Inventory Movement</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Track inventory in/out movements</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>

            <!-- Category Analysis -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-fuchsia-600 to-fuchsia-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>category</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Category Analysis</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Performance analysis by product category</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>

            <!-- Aging Report -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>schedule</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Aging Report</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Inventory aging and turnover analysis</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Order Reports -->
        <div *ngIf="activeTab === 'orders'" class="p-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- Order Summary -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>shopping_cart</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Order Summary</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Complete order status and summary</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>

            <!-- Delivery Performance -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-orange-500 to-orange-700 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>local_shipping</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Delivery Performance</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">On-time delivery and performance metrics</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>

            <!-- Order Value Analysis -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-sky-600 to-sky-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>attach_money</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Order Value Analysis</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Order value trends and analysis</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>

            <!-- Cancelled Orders -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-rose-600 to-rose-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>cancel</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Cancelled Orders</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Analysis of cancelled and returned orders</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Supplier Reports -->
        <div *ngIf="activeTab === 'suppliers'" class="p-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- Supplier Performance -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-violet-600 to-violet-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>business</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Supplier Performance</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Comprehensive supplier performance metrics</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>

            <!-- Payment Analysis -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-teal-600 to-teal-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>payment</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Payment Analysis</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Supplier payment terms and history</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>

            <!-- Supplier Ratings -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-700 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>star</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Supplier Ratings</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Quality ratings and feedback analysis</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Production Reports -->
        <div *ngIf="activeTab === 'production'" class="p-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- Production Efficiency -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-green-600 to-green-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>precision_manufacturing</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Production Efficiency</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Production line efficiency and output</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>

            <!-- Schedule Adherence -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-600 to-indigo-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>schedule</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Schedule Adherence</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Production schedule vs actual performance</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>

            <!-- Resource Utilization -->
            <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow">
              <div class="p-6 text-center flex flex-col h-full">
                <div class="w-14 h-14 rounded-full bg-gradient-to-br from-pink-600 to-pink-800 text-white flex items-center justify-center mx-auto mb-4">
                  <mat-icon>build</mat-icon>
                </div>
                <h5 class="text-lg font-semibold text-gray-800 mb-1">Resource Utilization</h5>
                <p class="text-gray-500 text-sm mb-5 flex-1">Machine and workforce utilization</p>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition inline-flex items-center gap-2 self-center">
                  <mat-icon>download</mat-icon>
                  Generate Report
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Custom Reports -->
        <div *ngIf="activeTab === 'custom'" class="p-6">
          <div class="bg-white rounded-xl shadow">
            <div class="px-6 py-4 border-b">
              <h5 class="text-lg font-semibold text-gray-800">Custom Report Builder</h5>
            </div>

            <div class="p-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700">Report Type</label>
                  <select class="w-full mt-1 border rounded-md px-3 py-2">
                    <option value="inventory">Inventory</option>
                    <option value="orders">Orders</option>
                    <option value="suppliers">Suppliers</option>
                    <option value="production">Production</option>
                    <option value="financial">Financial</option>
                  </select>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700">Report Format</label>
                  <select class="w-full mt-1 border rounded-md px-3 py-2">
                    <option value="pdf">PDF</option>
                    <option value="excel">Excel</option>
                    <option value="csv">CSV</option>
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700">Start Date</label>
                  <input type="date" class="w-full mt-1 border rounded-md px-3 py-2"/>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700">End Date</label>
                  <input type="date" class="w-full mt-1 border rounded-md px-3 py-2"/>
                </div>
              </div>

              <div class="mt-4">
                <label class="block text-sm font-medium text-gray-700">Additional Filters</label>
                <textarea rows="3" placeholder="Enter additional filter criteria" class="w-full mt-1 border rounded-md px-3 py-2"></textarea>
              </div>

              <div class="flex flex-col sm:flex-row gap-3 justify-end mt-6 pt-6 border-t">
                <button class="px-4 py-2 rounded-md border flex items-center gap-2">
                  <mat-icon>preview</mat-icon>
                  Preview
                </button>
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition flex items-center gap-2">
                  <mat-icon>download</mat-icon>
                  Generate Custom Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </div> <!-- /tabs wrapper -->
    </div>
  `
})
export class ReportsComponent {
  activeTab: 'inventory' | 'orders' | 'suppliers' | 'production' | 'custom' = 'inventory';
}
