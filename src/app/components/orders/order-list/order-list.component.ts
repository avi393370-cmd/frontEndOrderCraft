import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../services/order.service';
import { Order, OrderStatus } from '../../../models/order.model';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './order-list.component.html',
  
})
export class OrderListComponent implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  searchTerm = '';
  selectedStatus = '';
  selectedDateRange = '';

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
    
  }

  private loadOrders(): void {
    this.orderService.getOrders().subscribe(orders => {
      this.orders = orders;
      console.log(this.orders)
      this.filteredOrders = orders;
    });
  }

  applyFilter(): void {
    this.filteredOrders = this.orders.filter(order => {
      const term = this.searchTerm?.toLowerCase() || '';
      const matchesSearch =
        !term ||
        order.orderNumber.toLowerCase().includes(term) ||
        order.supplierName.toLowerCase().includes(term);

      const matchesStatus = !this.selectedStatus || order.status.toLowerCase() === this.selectedStatus;
      const matchesDateRange = this.matchesDateRange(order);

      return matchesSearch && matchesStatus && matchesDateRange;
    });
  }

  private matchesDateRange(order: Order): boolean {
    if (!this.selectedDateRange) return true;

    const orderDate = new Date(order.orderDate);
    const now = new Date();

    switch (this.selectedDateRange) {
      case 'today':
        return orderDate.toDateString() === now.toDateString();
      case 'week': {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return orderDate >= weekAgo;
      }
      case 'month':
        return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
      case 'quarter': {
        const quarter = Math.floor(now.getMonth() / 3);
        const orderQuarter = Math.floor(orderDate.getMonth() / 3);
        return orderQuarter === quarter && orderDate.getFullYear() === now.getFullYear();
      }
      default:
        return true;
    }
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.selectedDateRange = '';
    this.filteredOrders = this.orders;
  }

  updateOrderStatus(order: Order): void {
    
    const statusProgression: { [key: string]: string } = {
    DRAFT: 'PENDING',
    PENDING: 'CONFIRMED',
    CONFIRMED: 'SHIPPED',
    SHIPPED: 'DELIVERED'
    // DELIVERED has no next status (final state)
  };

    const nextStatus = statusProgression[order.status];
    if (nextStatus) {
      this.orderService.updateOrder(order.id, { status: nextStatus as OrderStatus }).subscribe({
        next: () => {
          alert(`Order status updated to ${nextStatus}`);
          this.loadOrders();
        },
        error: () => {
          alert('Failed to update order status');
        }
      });
    }
  }

  deleteOrder(order: Order): void {
    if (confirm(`Are you sure you want to delete order ${order.orderNumber}?`)) {
      this.orderService.deleteOrder(order.id).subscribe({
        next: () => {
          alert('Order deleted successfully');
          this.loadOrders();
        },
        error: () => {
          alert('Failed to delete order');
        }
      });
    }
  }

  getStatusDisplayName(status: string): string {
    const statusMap: { [key: string]: string } = {
      DRAFT: 'Draft',
     PENDING: 'Pending',
      CONFIRMED: 'Confirmed',
      SHIPPED: 'Shipped',
      DELIVERED: 'Delivered',
      CANCELLED: 'Cancelled',
     RETURNED: 'Returned'
    };
    return statusMap[status] || status;
  }
}
