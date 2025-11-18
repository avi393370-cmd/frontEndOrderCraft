import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ProductionSchedule, ProductionService } from '../../../services/production.service';
import { ChartData, ChartOptions, Chart, DoughnutController, ArcElement, Tooltip, Legend } from 'chart.js';

// 🔥 Register Controllers & Elements
Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

@Component({
  selector: 'app-scheduled-products',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './scheduled-products.component.html',
  styleUrls: ['./scheduled-products.component.css']
})
export class ScheduledProductsComponent implements OnInit {
  scheduledProducts: ProductionSchedule[] = [];
  loading = true;

  // ✅ Chart data
  statusChartData: ChartData<'doughnut'> = {
    labels: ['Scheduled', 'In Progress', 'Quality Check', 'Ready', 'Dispatched', 'Delivered'],
    datasets: [
      {
        data: [0, 0, 0, 0, 0, 0],
        backgroundColor: [
          '#FACC15', // Yellow
          '#3B82F6', // Blue
          '#EF4444', // Red
          '#F97316', // Orange
          '#8B5CF6', // Purple
          '#10B981', // Green
        ],
        borderWidth: 2,
        borderColor: '#FFFFFF'
      }
    ]
  };

  statusChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { 
            size: 12,
            family: "'Inter', sans-serif"
          },
          padding: 20,
          usePointStyle: true
        }
      },
      tooltip: {
        backgroundColor: '#1F2937',
        titleFont: { size: 13 },
        bodyFont: { size: 13 },
        padding: 12,
        cornerRadius: 8
      }
    },
    cutout: '65%'
  };

  constructor(private productionService: ProductionService) {}

  ngOnInit(): void {
    this.productionService.getScheduledProducts().subscribe({
      next: (data) => {
        this.scheduledProducts = data;
        this.updateChartData();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching scheduled products', err);
        this.loading = false;
      }
    });
  }

  // ✅ Helper method for status cards
  getStatusCards() {
    const statusCounts = this.calculateStatusCounts();
    return [
      {
        label: 'Scheduled',
        count: statusCounts.SCHEDULED,
        icon: 'schedule',
        bgColor: 'bg-yellow-100',
        iconColor: 'text-yellow-600'
      },
      {
        label: 'In Progress',
        count: statusCounts.IN_PROGRESS,
        icon: 'build',
        bgColor: 'bg-blue-100',
        iconColor: 'text-blue-600'
      },
      {
        label: 'Quality Check',
        count: statusCounts.QUALITY_CHECK,
        icon: 'verified',
        bgColor: 'bg-red-100',
        iconColor: 'text-red-600'
      },
      {
        label: 'Ready',
        count: statusCounts.READY,
        icon: 'check_circle',
        bgColor: 'bg-orange-100',
        iconColor: 'text-orange-600'
      },
      {
        label: 'Dispatched',
        count: statusCounts.DISPATCHED,
        icon: 'local_shipping',
        bgColor: 'bg-purple-100',
        iconColor: 'text-purple-600'
      },
      {
        label: 'Delivered',
        count: statusCounts.DELIVERED,
        icon: 'inventory_2',
        bgColor: 'bg-green-100',
        iconColor: 'text-green-600'
      }
    ];
  }

  // ✅ Helper method for status classes
  getStatusClasses(status: string): any {
    const statusClasses: { [key: string]: string } = {
      'SCHEDULED': 'bg-yellow-100 text-yellow-800',
      'IN_PROGRESS': 'bg-blue-100 text-blue-800',
      'QUALITY_CHECK': 'bg-red-100 text-red-800',
      'READY': 'bg-orange-100 text-orange-800',
      'DISPATCHED': 'bg-purple-100 text-purple-800',
      'DELIVERED': 'bg-green-100 text-green-800'
    };
    return statusClasses[status] || 'bg-gray-100 text-gray-800';
  }

  // ✅ Helper method for status icons
  getStatusIcon(status: string): string {
    const statusIcons: { [key: string]: string } = {
      'SCHEDULED': 'schedule',
      'IN_PROGRESS': 'build',
      'QUALITY_CHECK': 'verified',
      'READY': 'check_circle',
      'DISPATCHED': 'local_shipping',
      'DELIVERED': 'inventory_2'
    };
    return statusIcons[status] || 'help';
  }

  // ✅ Calculate status counts
  private calculateStatusCounts() {
    const statusCounts = {
      SCHEDULED: 0,
      IN_PROGRESS: 0,
      QUALITY_CHECK: 0,
      READY: 0,
      DISPATCHED: 0,
      DELIVERED: 0,
    };

    this.scheduledProducts.forEach(sp => {
      if (statusCounts[sp.status as keyof typeof statusCounts] !== undefined) {
        statusCounts[sp.status as keyof typeof statusCounts]++;
      }
    });

    return statusCounts;
  }

  // ✅ Update chart data
  private updateChartData() {
    const statusCounts = this.calculateStatusCounts();
    
    this.statusChartData = {
      ...this.statusChartData,
      datasets: [
        {
          ...this.statusChartData.datasets[0],
          data: [
            statusCounts.SCHEDULED,
            statusCounts.IN_PROGRESS,
            statusCounts.QUALITY_CHECK,
            statusCounts.READY,
            statusCounts.DISPATCHED,
            statusCounts.DELIVERED
          ]
        }
      ]
    };
  }

  // ✅ Dispatch product
  dispatch(id: number) {
    this.productionService.dispatchProduct(id).subscribe({
      next: (updated) => {
        const idx = this.scheduledProducts.findIndex(p => p.psId === id);
        if (idx > -1) this.scheduledProducts[idx] = updated;
        this.updateChartData(); // update chart after dispatch
      },
      error: (err) => console.error('Dispatch failed', err)
    });
  }

  exportXLS() {
    this.productionService.exportDeliveredXLS().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'production_schedules.xlsx';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => console.error('Export XLS failed', err)
    });
  }

  exportPDF() {
    this.productionService.exportDeliveredPDF().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'production_schedules.pdf';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => console.error('Export PDF failed', err)
    });
  }
}