
 
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import Swal from 'sweetalert2';
import { ProductDemand, ProductService } from '../../../services/product.service';
 
@Component({
  selector: 'app-demanded-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './demanded-products.component.html',
  styleUrl: './demanded-products.component.css',
})
export class DemandedProductsComponent implements OnInit {
  demandedProducts: ProductDemand[] = [];
  loading = true;
 
  showScheduleModal = false;
  selectedProduct: ProductDemand | null = null;
  schedule = {
    psStartDate: null,
    psEndDate: null,
    psQuantity: 0,
  };
 
  constructor(private productService: ProductService) {}
 
  ngOnInit() {
    this.loadDemandedProducts();
  }
 
  loadDemandedProducts() {
    this.loading = true;
    this.productService.getDemandedProducts().subscribe({
      next: (data) => {
        this.demandedProducts = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching demanded products', err);
        this.loading = false;
      },
    });
  }
 
  openScheduleModal(demand: ProductDemand) {
    this.selectedProduct = demand;
    this.schedule = {
      psStartDate: null,
      psEndDate: null,
      psQuantity: demand.demandQuantity,
    };
    this.showScheduleModal = true;
  }
 
  closeScheduleModal() {
    this.showScheduleModal = false;
    this.selectedProduct = null;
  }
 
  submitSchedule() {
    if (!this.selectedProduct) return;
    const demand = this.selectedProduct;
 
    Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to schedule production for ${demand.product.productName}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, schedule it!',
    }).then((result: any) => {
      if (result.isConfirmed) {
        // ✅ Send the demandId instead of productId
        this.productService
          .scheduleProduction(demand.demandId, this.schedule)
          .subscribe({
            next: () => {
              Swal.fire({
                icon: 'success',
                title: 'Scheduled!',
                text: 'Production has been successfully scheduled.',
              });
              this.loadDemandedProducts();
              this.closeScheduleModal();
            },
            error: (err) => {
             
 
              let errorMsg =
                'Something went wrong while scheduling production!';
              if (err?.error?.message) {
                errorMsg = err.error.message;
              } else if (err?.error) {
                errorMsg = err.error;
              }
 
              Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: errorMsg,
              });
            },
          });
      }
    });
  }

  deliverProduct(demand: ProductDemand) {
  this.productService.deliverProduct(demand.demandId).subscribe({
    next: () => this.loadDemandedProducts(),
    error: (err) => console.error('Error delivering product', err)
  });
}
}
 
 