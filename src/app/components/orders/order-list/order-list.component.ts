import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';


import { ProcurementService } from '../../../services/procurement.service';
import { OrderReturnModalComponent } from '../order-return-modal/order-return-modal.component';

@Component({
  selector: 'app-view-order',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    OrderReturnModalComponent,
  ],
  providers: [DatePipe],
  templateUrl: './order-list.component.html',
})
export class OrderListComponent {
  orders: any[] = [];
  filterForm!: FormGroup;
  isSortedDesc = true;
  orderId: number = 0;
  products: any[] = [];
  rawMaterials: any[] = [];
  allSuppliers: any[] = [];



  // Edit Modal controls
  editModalVisible = false;
  editingOrderId: number | null = null;
  orderForm!: FormGroup;

  // Return Modal
  returnModalVisible = false;
  selectedOrder: any = null;

    orderDetailsModalVisible = false;
  

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private procurementService: ProcurementService,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.orderId = Number(this.route.snapshot.paramMap.get('id'));
    this.initializeFilterForm();
    this.fetchOrders();
    this.fetchSuppliers(); // Fetch suppliers for edit modal
  }

  private initializeFilterForm(): void {
    this.filterForm = this.fb.group({
      status: [''],
      date: [''],
    });

    this.filterForm.valueChanges
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe(() => this.fetchOrders());
  }

  fetchOrders(): void {
    const { status, date } = this.filterForm.value;
    const formattedDate = date
      ? this.datePipe.transform(date, 'yyyy-MM-dd') || ''
      : '';

    this.procurementService.getAllOrders().subscribe({
      next: (data: any) => {
        this.orders = [...data];
        this.sortOrders();
      },
      error: (err: any) => console.error('Error fetching orders:', err),
    });
  }

  private fetchSuppliers(): void {
    this.procurementService.getAllSuppliers().subscribe({
      next: (data: any) => {
        this.allSuppliers = data;
      },
      error: (err: any) => console.error('Error fetching suppliers:', err),
    });
  }

  goToTrackOrder(id: number) {
    this.router.navigate(['/track-order', id]);
  }

  toggleSort(): void {
    this.isSortedDesc = !this.isSortedDesc;
    this.sortOrders();
  }

  sortOrders(): void {
    this.orders.sort((a, b) => {
      const dateA = new Date(a.orderDate).getTime();
      const dateB = new Date(b.orderDate).getTime();
      return this.isSortedDesc ? dateB - dateA : dateA - dateB;
    });
  }

  viewOrderDetails(order: any) {
  this.selectedOrder = order;
  this.orderDetailsModalVisible = true;
}

closeOrderDetailsModal() {
  this.orderDetailsModalVisible = false;
  this.selectedOrder = null;
}

getOrderTotal(items: any[]): number {
  if (!items) return 0;
  return items.reduce((total, item) => total + (item.cost || 0), 0);
}

  onCancelOrder(orderId: number): void {
    const confirmed = confirm('Are you sure you want to cancel this order?');
    if (confirmed) {
      this.procurementService.cancelOrder(orderId).subscribe({
        next: () => {
          alert('Order cancelled successfully.');
          this.fetchOrders();
        },
        error: () => {
          alert('Failed to cancel order.');
        },
      });
    }
  }

  downloadInvoicePdf(orderId: number): void {
    if (!orderId) return;

    this.procurementService.downloadInvoice(orderId).subscribe({
      next: (fileData: any) => {
        const blob = new Blob([fileData], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `invoice_order_${orderId}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      },
      error: () => alert('❌ Failed to download invoice for order ' + orderId),
    });
  }

  deleteOrder(orderId: number): void {
    if (!orderId) return;

    if (!confirm('Are you sure you want to delete this order?')) {
      return;
    }

    this.procurementService.deleteOrder(orderId).subscribe({
      next: () => {
        this.orders = this.orders.filter((o) => o.purchaseOrderId !== orderId);
        alert('Order deleted successfully.');
      },
      error: () => alert('❌ Failed to delete order'),
    });
  }

  // =================
  // Edit Modal Logic - FIXED
  // =================

  openEditModal(order: any) {
    this.editModalVisible = true;
    this.editingOrderId = order.purchaseOrderId;

    // Store the original order data for reference
    const isCustomer = order.orderType === 'CUSTOMER';

    // Initialize products or raw materials based on order type
    if (isCustomer) {
      this.products = order.items
        .filter((item: any) => item.product)
        .map((item: any) => item.product);
    } else {
      this.rawMaterials = order.items
        .filter((item: any) => item.rawMaterial || item.rawmaterial)
        .map((item: any) => item.rawMaterial || item.rawmaterial);
    }

    this.orderForm = this.fb.group({
      orderType: [{ value: order.orderType || order.ordertype, disabled: true }],
      orderDate: [{ value: order.orderDate, disabled: true }],
      expectedDelivery: [order.expectedDelivery, Validators.required],
      supplierId: [order.supplier?.supplier_id || null, Validators.required],
      deliveryStatus: [order.deliveryStatus, Validators.required],
      items: this.fb.array([])
    });

    // Initialize items form array
    this.initializeItemsFormArray(order.items, isCustomer);
  }

  private initializeItemsFormArray(items: any[], isCustomer: boolean): void {
    const itemsFormArray = this.orderForm.get('items') as FormArray;
    itemsFormArray.clear();

    items.forEach((item: any) => {
      const productId = isCustomer 
        ? item.product?.productId 
        : (item.rawMaterial?.rawMaterialId || item.rawmaterial?.raw_material_id);
      
      itemsFormArray.push(
        this.fb.group({
          itemId: [item.itemId || item.orderItemId || null],
          productId: [productId, Validators.required],
          productName: [{ 
            value: this.getProductName(item, isCustomer), 
            disabled: true 
          }],
          quantity: [
            item.quantity, 
            [Validators.required, Validators.min(1)]
          ],
          unitPrice: [
            { 
              value: item.unitPrice || this.calculateUnitPrice(item), 
              disabled: true 
            }
          ],
          cost: [
            { 
              value: item.cost, 
              disabled: false 
            }, 
            [Validators.required, Validators.min(0)]
          ],
        })
      );
    });
  }

  private getProductName(item: any, isCustomer: boolean): string {
    if (isCustomer && item.product) {
      return item.product.productName || 'Unknown Product';
    } else if (item.rawMaterial || item.rawmaterial) {
      const material = item.rawMaterial || item.rawmaterial;
      return material.material_name || material.name || 'Unknown Material';
    }
    return 'Unknown Item';
  }

  private calculateUnitPrice(item: any): number {
    return item.quantity > 0 ? item.cost / item.quantity : 0;
  }

  closeEditModal() {
    this.editModalVisible = false;
    this.editingOrderId = null;
    this.products = [];
    this.rawMaterials = [];
  }

  get items(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

    addItem() {
    const isCustomer = this.orderForm.get('orderType')?.value === 'CUSTOMER';
    this.items.push(
      this.fb.group({
        productId: ['', [Validators.required, Validators.min(1)]], // same key used for both
        quantity: ['', [Validators.required, Validators.min(1)]],
        cost: ['', [Validators.required, Validators.min(0)]],
      })
    );
  }

  removeItem(idx: number) {
    if (this.items.length > 1) {
      this.items.removeAt(idx);
    }
  }


  onQuantityChange(index: number): void {
    const itemGroup = this.items.at(index);
    const quantity = itemGroup.get('quantity')?.value;
    const unitPrice = itemGroup.get('unitPrice')?.value;
    
    if (quantity && unitPrice) {
      const newCost = quantity * unitPrice;
      itemGroup.get('cost')?.setValue(newCost);
    }
  }

  saveEditedOrder() {
    if (this.orderForm.invalid || !this.editingOrderId) {
      this.markFormGroupTouched(this.orderForm);
      return;
    }

    const formValue = this.orderForm.getRawValue();
    const isCustomer = formValue.orderType === 'CUSTOMER';

    const itemsPayload = formValue.items.map((item: any) => {
      const payload: any = {
        itemId: item.itemId || null,
        quantity: item.quantity,
        cost: item.cost,
      };

      if (isCustomer) {
        payload.product = { productId: item.productId };
      } else {
        payload.rawMaterial = { rawMaterialId: item.productId };
      }

      return payload;
    });

    const payload = {
      orderDate: formValue.orderDate,
      expectedDelivery: formValue.expectedDelivery,
      deliveryStatus: formValue.deliveryStatus,
      supplier: { supplier_id: formValue.supplierId },
      items: itemsPayload,
    };

    this.procurementService
      .updateOrder(this.editingOrderId, payload)
      .subscribe({
        next: () => {
          this.fetchOrders();
          this.closeEditModal();
          alert('✅ Order updated successfully!');
        },
        error: (error) => {
          console.error('Update error:', error);
          alert('❌ Failed to update order.');
        },
      });
  }

  private markFormGroupTouched(formGroup: FormGroup | FormArray): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      if (control instanceof FormGroup || control instanceof FormArray) {
        this.markFormGroupTouched(control);
      } else {
        control?.markAsTouched();
      }
    });
  }

  isCustomerOrder(): boolean {
    return this.orderForm?.get('orderType')?.value === 'CUSTOMER';
  }

  downloadReport() {
    this.procurementService.downloadAllOrdersPdf().subscribe({
      next: (data: Blob) => {
        const blob = new Blob([data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'all-orders.pdf';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Error downloading report:', error);
        alert('❌ Failed to download report.');
      }
    });
  }
// Remove both imports and use this native approach
exportToExcel() {
  try {
    const filtered = this.orders;
    let totalQuantity = 0;
    let totalCost = 0;

    const data = filtered.map((order: any) => {
      let orderTotal = 0;
      let orderQuantity = 0;

      order.items.forEach((item: any) => {
        orderQuantity += item.quantity;
        orderTotal += item.cost;
      });

      totalQuantity += orderQuantity;
      totalCost += orderTotal;

      return {
        'Order ID': order.purchaseOrderId,
        'Order Type': order.orderType || order.ordertype || 'N/A',
        'Order Date': order.orderDate,
        Status: order.deliveryStatus,
        'Expected Delivery': order.expectedDelivery,
        'Supplier ID': order.supplier?.supplier_id || '—',
        'Supplier Name': order.supplier?.supplierName || order.supplier?.name || '—',
        Items: order.items
          .map((i: any) => {
            if (i.product) {
              return `${i.product.productName} (x${i.quantity})`;
            } else if (i.rawMaterial || i.rawmaterial) {
              const material = i.rawMaterial || i.rawmaterial;
              return `${material.material_name || material.name} (x${i.quantity})`;
            } else {
              return `Unknown Item (x${i.quantity})`;
            }
          })
          .join(', '),
        'Order Total (₹)': orderTotal.toFixed(2),
      };
    });

    // Add summary row
    data.push({
      'Order ID': 'TOTAL',
      'Order Type': '',
      'Order Date': '',
      Status: '',
      'Expected Delivery': '',
      'Supplier ID': '',
      'Supplier Name': '',
      Items: `Total Items: ${totalQuantity}`,
      'Order Total (₹)': totalCost.toFixed(2),
    });

    // Convert to CSV as fallback
    this.exportToCSV(data);
    
  } catch (error) {
    console.error('Error exporting data:', error);
    alert('❌ Failed to export data.');
  }
}

private exportToCSV(data?: any[]) {
  if (!data) {
    data = this.orders.map((order: any) => {
      let orderTotal = 0;
      let orderQuantity = 0;

      order.items.forEach((item: any) => {
        orderQuantity += item.quantity;
        orderTotal += item.cost;
      });

      return {
        'Order ID': order.purchaseOrderId,
        'Order Type': order.orderType || order.ordertype || 'N/A',
        'Order Date': order.orderDate,
        Status: order.deliveryStatus,
        'Expected Delivery': order.expectedDelivery,
        'Supplier ID': order.supplier?.supplier_id || '—',
        'Items': order.items
          .map((i: any) => {
            if (i.product) {
              return `${i.product.productName} (x${i.quantity})`;
            } else if (i.rawMaterial || i.rawmaterial) {
              const material = i.rawMaterial || i.rawmaterial;
              return `${material.material_name || material.name} (x${i.quantity})`;
            } else {
              return `Unknown Item (x${i.quantity})`;
            }
          })
          .join('; '),
        'Order Total (₹)': orderTotal.toFixed(2),
      };
    });
  }

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Handle values that might contain commas
        return `"${String(value || '').replace(/"/g, '""')}"`;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  link.setAttribute('href', url);
  link.setAttribute('download', `orders-report-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

  // Return Modal Methods
  openReturnModal(order: any) {
    this.selectedOrder = order;
    this.returnModalVisible = true;
  }

  closeReturnModal() {
    this.returnModalVisible = false;
    this.selectedOrder = null;
  }

  submitReturnOrder(payload: any) {
    this.procurementService.createReturnOrder(payload).subscribe({
      next: () => {
        alert('Return order submitted successfully!');
        this.closeReturnModal();
        this.fetchOrders();
      },
      error: (err: any) => {
        console.error('Return order error:', err);
        alert('Failed to submit return order. Please try again.');
      },
    });
  }

  // Helper method for template
  getSupplierName(supplierId: number): string {
    const supplier = this.allSuppliers.find(s => s.id === supplierId || s.supplier_id === supplierId);
    return supplier?.name || supplier?.supplierName || 'Unknown Supplier';
  }


}