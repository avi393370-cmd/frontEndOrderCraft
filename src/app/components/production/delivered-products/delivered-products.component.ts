import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DeliveredProduct, ProductionService } from '../../../services/production.service';

@Component({
  selector: 'app-delivered-products',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './delivered-products.component.html',
  styleUrls: ['./delivered-products.component.css']
})
export class DeliveredProductsComponent implements OnInit {
  deliveredProducts: DeliveredProduct[] = [];
  loading = true;
  error: string | null = null;

  constructor(private productionService: ProductionService) {}

  ngOnInit(): void {
    this.fetchDeliveredProducts();
  }

  fetchDeliveredProducts(): void {
    this.loading = true;
    this.error = null;
    
    this.productionService.getDeliveredProducts().subscribe({
      next: (data) => {
        this.deliveredProducts = data;
        console.log('Delivered products loaded:', this.deliveredProducts);
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load delivered products. Please try again.';
        this.loading = false;
        console.error('Error fetching delivered products:', err);
      }
    });
  }

  /**
   * Retry loading products when error occurs
   */
  retryLoading(): void {
    this.fetchDeliveredProducts();
  }

  /**
   * Get completion percentage for progress display
   */
  getCompletionPercentage(completed: number, total: number): number {
    if (!total || total === 0) return 0;
    return Math.round((completed / total) * 100);
  }

  /**
   * Get status badge classes based on product status
   */
  getStatusClasses(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'DELIVERED': 'bg-green-100 text-green-800',
      'DISPATCHED': 'bg-purple-100 text-purple-800',
      'READY': 'bg-orange-100 text-orange-800',
      'IN_PROGRESS': 'bg-blue-100 text-blue-800',
      'SCHEDULED': 'bg-yellow-100 text-yellow-800',
      'QUALITY_CHECK': 'bg-red-100 text-red-800'
    };
    
    return statusClasses[status] || 'bg-gray-100 text-gray-800';
  }

  /**
   * Get Material Icon for status
   */
  getStatusIcon(status: string): string {
    const statusIcons: { [key: string]: string } = {
      'DELIVERED': 'check_circle',
      'DISPATCHED': 'local_shipping',
      'READY': 'inventory_2',
      'IN_PROGRESS': 'build',
      'SCHEDULED': 'schedule',
      'QUALITY_CHECK': 'verified'
    };
    
    return statusIcons[status] || 'help';
  }

  /**
   * Format date for display
   */
  formatDate(dateString: string): string {
    if (!dateString) return 'Not specified';
    
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid date';
    }
  }
}