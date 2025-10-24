import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { InventoryService } from '../../../services/inventory.service';
import { InventoryItem } from '../../../models/inventory.model';
import { RawMaterialService } from '../../../services/raw-material.service';

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './inventory-list.component.html'
})
export class InventoryListComponent implements OnInit {
 
  filteredItems: any = [];
  searchTerm = '';
  selectedCategory = '';
  selectedStatus = '';

  rawMaterials:any

  constructor(private inventoryService: InventoryService,private rawMaterialService:RawMaterialService) {}

  ngOnInit(): void {
    //this.loadInventoryItems();
    this.loadRawMaterials()
  }

 

  private loadRawMaterials():void{
    this.rawMaterialService.getAllRawMaterials().subscribe(items=>{
      this.rawMaterials=items;
      this.filteredItems=items;
      console.log(this.filteredItems)
    })
  }

  applyFilter(): void {
    this.filteredItems = this.rawMaterials.filter((item:any)=> {
      const matchesSearch =
        !this.searchTerm ||
        item.raw_material_name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        item.raw_material_id.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesCategory = !this.selectedCategory || item.category.toLowerCase() === this.selectedCategory;
      const matchesStatus = !this.selectedStatus || item.status.toLowerCase() === this.selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.selectedStatus = '';
    this.filteredItems = this.rawMaterials;
  }

  deleteItem(id:number): void {
    if (confirm(`Are you sure you want to delete ?`)) {
      this.rawMaterialService.deleteRawMaterial(id).subscribe({
        next: () => {
          alert('Item deleted successfully');
          this.loadRawMaterials();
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
