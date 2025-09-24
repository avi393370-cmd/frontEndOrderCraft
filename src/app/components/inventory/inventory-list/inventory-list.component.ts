import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { InventoryService } from '../../../services/inventory.service';
import { InventoryItem } from '../../../models/inventory.model';

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './inventory-list.component.html'
})
export class InventoryListComponent implements OnInit {
  inventoryItems: InventoryItem[] = [];
  filteredItems: InventoryItem[] = [];
  searchTerm = '';
  selectedCategory = '';
  selectedStatus = '';

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.loadInventoryItems();
  }

  private loadInventoryItems(): void {
    this.inventoryService.getInventoryItems().subscribe(items => {
      this.inventoryItems = items;
      this.filteredItems = items;
    });
  }

  applyFilter(): void {
    this.filteredItems = this.inventoryItems.filter(item => {
      const matchesSearch =
        !this.searchTerm ||
        item.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        item.sku.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesCategory = !this.selectedCategory || item.category.toLowerCase() === this.selectedCategory;
      const matchesStatus = !this.selectedStatus || item.status.toLowerCase() === this.selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.selectedStatus = '';
    this.filteredItems = this.inventoryItems;
  }

  deleteItem(item: InventoryItem): void {
    if (confirm(`Are you sure you want to delete ${item.name}?`)) {
      this.inventoryService.deleteInventoryItem(item.id).subscribe({
        next: () => {
          alert('Item deleted successfully');
          this.loadInventoryItems();
        },
        error: () => {
          alert('Failed to delete item');
        }
      });
    }
  }

  getCategoryDisplayName(category: string): string {
    const map: Record<string, string> = {
      RAW_MATERIALS: 'Raw Materials',
      FINISHED_GOODS: 'Finished Goods',
      TOOLS: 'Tools'
    };
    return map[category] || category;
  }

  getStatusDisplayName(status: string): string {
    const map: Record<string, string> = {
      IN_STOCK: 'In Stock',
      LOW_STOCK: 'Low Stock',
      OUT_OF_STOCK: 'Out of Stock',
      DISCONTINUED: 'Discontinued'
    };
    return map[status] || status;
  }

  getQuantityClass(item: InventoryItem): string {
    if (item.quantity === 0) return 'text-red-600';
    if (item.quantity <= item.minThreshold) return 'text-yellow-600';
    return 'text-green-600';
  }
}
