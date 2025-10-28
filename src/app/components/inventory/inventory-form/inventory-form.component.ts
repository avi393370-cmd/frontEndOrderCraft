// import { Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
// import { Router, ActivatedRoute } from '@angular/router';
// import { InventoryService } from '../../../services/inventory.service';

// @Component({
//   selector: 'app-inventory-form',
//   standalone: true,
//   imports: [CommonModule, ReactiveFormsModule],
//   templateUrl: './inventory-form.component.html'
  
// })
// export class InventoryFormComponent implements OnInit {
//   inventoryForm: FormGroup;
//   isEditMode = false;
//   isLoading = false;
//   itemId: any

//   constructor(
//     private fb: FormBuilder,
//     private inventoryService: InventoryService,
//     private router: Router,
//     private route: ActivatedRoute
//   ) {
//     this.inventoryForm = this.fb.group({
//       name: ['', [Validators.required]],
//       description: [''],
//       category: ['', [Validators.required]],
//       sku: ['', [Validators.required]],
//       quantity: [0, [Validators.required, Validators.min(0)]],
//       minThreshold: [0, [Validators.required, Validators.min(0)]],
//       maxThreshold: [0, [Validators.required, Validators.min(0)]],
//       unitPrice: [0, [Validators.required, Validators.min(0.01)]],
//       supplier: ['', ],
//       location: ['', [Validators.required]],
//       status: ['in_stock', [Validators.required]]
//     });
//   }

//   ngOnInit(): void {
//     this.itemId = this.route.snapshot.paramMap.get('id');
//     if (this.itemId) {
//       this.isEditMode = true;
//       this.loadItem();
//     }
//   }

//   private loadItem(): void {
//     if (this.itemId) {
//       this.inventoryService.getInventoryItem(this.itemId).subscribe(item => {
//         if (item) {
//           this.inventoryForm.patchValue(item);
//         }
//       });
//     }
//   }

//   onSubmit(): void {
//     if (this.inventoryForm.invalid) {
//       this.inventoryForm.markAllAsTouched();
//       return;
//     }

//     this.isLoading = true;
//     const formData = this.inventoryForm.value;

//     const operation = this.isEditMode
//       ? this.inventoryService.updateInventoryItem(this.itemId!, formData)
//       : this.inventoryService.addInventoryItem(formData);

//     operation.subscribe({
//       next: () => {
//         this.isLoading = false;
//         alert(`Item ${this.isEditMode ? 'updated' : 'created'} successfully!`);
//         this.router.navigate(['/inventory']);
//       },
//       error: () => {
//         this.isLoading = false;
//         alert(`Failed to ${this.isEditMode ? 'update' : 'create'} item`);
//       }
//     });
//   }

//   goBack(): void {
//     this.router.navigate(['/inventory']);
//   }

//   getTotalValue(): number {
//     const quantity = this.inventoryForm.get('quantity')?.value || 0;
//     const unitPrice = this.inventoryForm.get('unitPrice')?.value || 0;
//     return quantity * unitPrice;
//   }

//   getStockStatusClass(): string {
//     const quantity = this.inventoryForm.get('quantity')?.value || 0;
//     const minThreshold = this.inventoryForm.get('minThreshold')?.value || 0;

//     if (quantity === 0) return 'bg-red-100 text-red-600';
//     if (quantity <= minThreshold) return 'bg-yellow-100 text-yellow-600';
//     return 'bg-green-100 text-green-600';
//   }

//   getStockStatusText(): string {
//     const quantity = this.inventoryForm.get('quantity')?.value || 0;
//     const minThreshold = this.inventoryForm.get('minThreshold')?.value || 0;

//     if (quantity === 0) return 'Out of Stock';
//     if (quantity <= minThreshold) return 'Low Stock';
//     return 'In Stock';
//   }

//   getCategoryDisplayName(category: string): string {
//     const categoryMap: { [key: string]: string } = {
//       RAW_MATERIALS: 'Raw Materials',
//       FINISHED_GOODS: 'Finished Goods',
      
//       TOOLS: 'Tools'
//     };
//     return categoryMap[category] || category;
//   }
// }
