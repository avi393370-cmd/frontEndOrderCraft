import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-production-schedule',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

      <!-- Page header -->
      <div class="mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 class="text-2xl font-semibold text-gray-800">Production Schedule</h2>
          <p class="text-gray-500">Manage production schedules and resource allocation</p>
        </div>
        <button class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg shadow font-medium flex items-center gap-2">
          ➕ Schedule Production
        </button>
      </div>

      <!-- Overview cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow p-5 flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-blue-600 text-white flex items-center justify-center">⏰</div>
          <div>
            <h3 class="text-3xl font-bold text-gray-800">12</h3>
            <p class="text-gray-600 font-medium">Scheduled Jobs</p>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow p-5 flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-green-600 text-white flex items-center justify-center">▶️</div>
          <div>
            <h3 class="text-3xl font-bold text-gray-800">5</h3>
            <p class="text-gray-600 font-medium">In Progress</p>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow p-5 flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-amber-600 text-white flex items-center justify-center">⏸️</div>
          <div>
            <h3 class="text-3xl font-bold text-gray-800">2</h3>
            <p class="text-gray-600 font-medium">On Hold</p>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow hover:shadow-lg transition-shadow p-5 flex items-center gap-4">
          <div class="w-14 h-14 rounded-xl bg-cyan-600 text-white flex items-center justify-center">✅</div>
          <div>
            <h3 class="text-3xl font-bold text-gray-800">8</h3>
            <p class="text-gray-600 font-medium">Completed Today</p>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-xl shadow mb-6 p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <input type="text" placeholder="Search by product or batch"
               class="w-full border rounded-lg px-3 py-2 focus:ring focus:ring-blue-300" />

        <select class="w-full border rounded-lg px-3 py-2">
          <option value="">All Status</option>
          <option value="scheduled">Scheduled</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="on_hold">On Hold</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select class="w-full border rounded-lg px-3 py-2">
          <option value="">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <button class="bg-gray-200 hover:bg-gray-300 rounded-lg px-3 py-2 w-full flex items-center justify-center gap-2">
          ❌ Clear Filters
        </button>
      </div>

      <!-- Table -->
      <div class="bg-white rounded-xl shadow">
        <div class="px-6 py-4 border-b">
          <h5 class="text-lg font-semibold text-gray-800">Production Schedule</h5>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-gray-600">Product</th>
                <th class="px-4 py-3 text-left text-gray-600">Quantity</th>
                <th class="px-4 py-3 text-left text-gray-600">Schedule</th>
                <th class="px-4 py-3 text-left text-gray-600">Assigned To</th>
                <th class="px-4 py-3 text-left text-gray-600">Priority</th>
                <th class="px-4 py-3 text-left text-gray-600">Status</th>
                <th class="px-4 py-3 text-left text-gray-600">Progress</th>
                <th class="px-4 py-3 text-left text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr *ngFor="let schedule of productionSchedules" class="hover:bg-gray-50">
                <td class="px-4 py-3">
                  <strong class="text-gray-800">{{schedule.productName}}</strong>
                  <div class="text-xs text-gray-500">Batch: {{schedule.batchNumber}}</div>
                </td>
                <td class="px-4 py-3 text-sm">
                  Planned: {{schedule.plannedQuantity}}
                  <div *ngIf="schedule.actualQuantity" class="text-xs text-gray-500">
                    Actual: {{schedule.actualQuantity}}
                  </div>
                </td>
                <td class="px-4 py-3 text-sm">
                  <div>Start: {{schedule.startDate | date:'short'}}</div>
                  <div>End: {{schedule.endDate | date:'short'}}</div>
                </td>
                <td class="px-4 py-3">{{schedule.assignedTo}}</td>
                <td class="px-4 py-3">
                  <span class="px-2 py-1 rounded-full text-xs font-medium"
                        [ngClass]="{
                          'bg-red-100 text-red-700': schedule.priority === 'urgent',
                          'bg-amber-100 text-amber-800': schedule.priority === 'high',
                          'bg-blue-100 text-blue-800': schedule.priority === 'medium',
                          'bg-green-100 text-green-800': schedule.priority === 'low'
                        }">
                    {{schedule.priority | titlecase}}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <span class="px-3 py-1 rounded-full text-xs font-medium"
                        [ngClass]="{
                          'bg-gray-100 text-gray-600': schedule.status === 'scheduled',
                          'bg-blue-100 text-blue-800': schedule.status === 'in_progress',
                          'bg-green-100 text-green-800': schedule.status === 'completed',
                          'bg-amber-100 text-amber-800': schedule.status === 'on_hold',
                          'bg-red-100 text-red-800': schedule.status === 'cancelled'
                        }">
                    {{getStatusDisplayName(schedule.status)}}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <div class="w-40 bg-gray-200 rounded-full h-2">
                    <div class="h-2 rounded-full"
                         [ngClass]="{
                           'bg-blue-600': getProgressPercentage(schedule) >= 80,
                           'bg-yellow-500': getProgressPercentage(schedule) >= 50 && getProgressPercentage(schedule) < 80,
                           'bg-red-500': getProgressPercentage(schedule) < 50
                         }"
                         [style.width.%]="getProgressPercentage(schedule)">
                    </div>
                  </div>
                  <small class="block text-center mt-1 text-gray-600 text-xs">
                    {{getProgressPercentage(schedule)}}%
                  </small>
                </td>
                <td class="px-4 py-3 flex gap-2">
                  <button class="text-blue-600 hover:text-blue-800">✏️</button>
                  <button *ngIf="schedule.status === 'scheduled' || schedule.status === 'on_hold'" class="text-green-600">▶️</button>
                  <button *ngIf="schedule.status === 'in_progress'" class="text-yellow-600">⏸️</button>
                  <button *ngIf="schedule.status === 'in_progress'" class="text-green-700">✅</button>
                  <button class="text-red-600 hover:text-red-800">🗑️</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [``]
})
export class ProductionScheduleComponent implements OnInit {
  productionSchedules = [
    {
      id: '1',
      productName: 'Steel Frame Assembly',
      batchNumber: 'BATCH-2024-001',
      plannedQuantity: 100,
      actualQuantity: 75,
      startDate: new Date('2024-01-20'),
      endDate: new Date('2024-01-25'),
      assignedTo: 'Production Team A',
      priority: 'high',
      status: 'in_progress'
    },
    {
      id: '2',
      productName: 'Aluminum Components',
      batchNumber: 'BATCH-2024-002',
      plannedQuantity: 200,
      actualQuantity: null,
      startDate: new Date('2024-01-22'),
      endDate: new Date('2024-01-28'),
      assignedTo: 'Production Team B',
      priority: 'medium',
      status: 'scheduled'
    },
    {
      id: '3',
      productName: 'Electronic Modules',
      batchNumber: 'BATCH-2024-003',
      plannedQuantity: 50,
      actualQuantity: 50,
      startDate: new Date('2024-01-18'),
      endDate: new Date('2024-01-20'),
      assignedTo: 'Production Team C',
      priority: 'urgent',
      status: 'completed'
    }
  ];

  ngOnInit(): void {}

  getStatusDisplayName(status: string): string {
    const statusMap: { [key: string]: string } = {
      scheduled: 'Scheduled',
      in_progress: 'In Progress',
      completed: 'Completed',
      on_hold: 'On Hold',
      cancelled: 'Cancelled'
    };
    return statusMap[status] || status;
  }

  getProgressPercentage(schedule: any): number {
    if (schedule.status === 'completed') return 100;
    if (schedule.status === 'scheduled') return 0;
    if (schedule.actualQuantity && schedule.plannedQuantity) {
      return Math.round((schedule.actualQuantity / schedule.plannedQuantity) * 100);
    }
    return 50;
  }
}
