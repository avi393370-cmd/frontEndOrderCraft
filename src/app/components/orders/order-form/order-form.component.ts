import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Supplier } from '../../../models/supplier.model';
import { InventoryItem, ProductCategory } from '../../../models/inventory.model';
import { OrderService } from '../../../services/order.service';
import { SupplierService } from '../../../services/supplier.service';
import { InventoryService } from '../../../services/inventory.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { OrderItem } from '../../../models/order.model';
import { CustomerService } from '../../../services/customer.service';

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './order-form.component.html',
})
export class OrderFormComponent implements OnInit {
  orderForm: FormGroup;
  isEditMode = false;
  isLoading = false;
  orderId: number | null = null;
  suppliers: Supplier[] = [];
  customers: any[] = [];
  inventoryItems: InventoryItem[] = [];
  filteredInventoryItems: InventoryItem[] = [];

  constructor(
    private fb: FormBuilder,
    private orderService: OrderService,
    private supplierService: SupplierService,
    private inventoryService: InventoryService,
    private router: Router,
    private customerService: CustomerService,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {
    this.orderForm = this.fb.group({
      orderType: ['SUPPLIER', [Validators.required]],
      supplierId: [''],
      customerId: [''],
      expectedDeliveryDate: ['', [Validators.required]],
      status: ['DRAFT', [Validators.required]],
      createdBy: ['', [Validators.required]], // add Validators.email if you need email format
      notes: [''],
      items: this.fb.array([])
    });
  }

  get orderItems(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

  ngOnInit(): void {
    this.loadSuppliers();
    this.loadInventoryItems();
    this.loadCustomers();

    // Toggle required supplier/customer + refilter items + auto-fix rows
    this.orderForm.get('orderType')?.valueChanges.subscribe((type: 'SUPPLIER' | 'CUSTOMER') => {
      const supplierCtrl = this.orderForm.get('supplierId');
      const customerCtrl = this.orderForm.get('customerId');

      if (type === 'SUPPLIER') {
        supplierCtrl?.setValidators([Validators.required]);
        customerCtrl?.clearValidators();
        customerCtrl?.setValue('');
      } else {
        customerCtrl?.setValidators([Validators.required]);
        supplierCtrl?.clearValidators();
        supplierCtrl?.setValue('');
      }
      supplierCtrl?.updateValueAndValidity({ emitEvent: false });
      customerCtrl?.updateValueAndValidity({ emitEvent: false });

      this.updateFilteredItems();
      // Reconcile each row with new type
      this.orderItems.controls.forEach((g, idx) => this.ensureRowMatchesType(idx, true));
    });

    
    const id = this.route.snapshot.paramMap.get('id');
    this.orderId=Number(id)
     
    if (this.orderId) {
      this.isEditMode = true;
      setTimeout(() => this.loadOrder(), 300);
    } else {
      this.updateFilteredItems();
      this.addOrderItem();
    }
  }

  private loadSuppliers(): void {
    this.supplierService.getSuppliers().subscribe(suppliers => {
      this.suppliers = suppliers;
    });
  }

  private loadCustomers(): void {
    this.customerService.getAllCustomers().subscribe({
      next: (data) => {
        this.customers = data || [];
      },
      error: (err) => console.error(err)
    });
  }

  private loadInventoryItems(): void {
    this.inventoryService.getInventoryItems().subscribe(items => {
      this.inventoryItems = items || [];
      this.updateFilteredItems();

      // Populate existing rows (if any) once inventory is in
      this.orderItems.controls.forEach((_, idx) => this.onItemChange(idx));
    });
  }

  // ---- CATEGORY NORMALIZER ----
  private normalizeCategory(val: any): 'RAW_MATERIALS' | 'FINISHED_GOODS' | null {
    if (val === null || val === undefined) return null;

    // Numeric enum support
    if (typeof val === 'number') {
      if (val === (ProductCategory as any).RAW_MATERIALS) return 'RAW_MATERIALS';
      if (val === (ProductCategory as any).FINISHED_GOODS) return 'FINISHED_GOODS';
    }

    // String-ish values support: raw_materials, RAW_MATERIAL, finished_good, finished goods, etc.
    const s = String(val).trim().toUpperCase().replace(/[\s-]/g, '_');
    if (s.includes('RAW')) return 'RAW_MATERIALS';
    if (s.includes('FINISHED')) return 'FINISHED_GOODS';
    return null;
  }

  private currentRequiredCategory(): 'RAW_MATERIALS' | 'FINISHED_GOODS' | null {
    const type = this.orderForm.get('orderType')?.value as 'SUPPLIER' | 'CUSTOMER' | undefined;
    if (!type) return null;
    return type === 'SUPPLIER' ? 'RAW_MATERIALS' : 'FINISHED_GOODS';
  }

  private updateFilteredItems(): void {
    const required = this.currentRequiredCategory();
    if (!required) { this.filteredInventoryItems = []; return; }

    // Strictly filter by category only (per your requirement)
    this.filteredInventoryItems = (this.inventoryItems || []).filter(
      item => this.normalizeCategory(item.category) === required
    );
  }

  addOrderItem(): void {
    this.orderItems.push(this.createOrderItemFormGroup());
    // Auto-pick first valid item for convenience
    this.ensureRowMatchesType(this.orderItems.length - 1, true);
    this.onItemChange(this.orderItems.length - 1);
  }

  removeOrderItem(index: number): void {
    this.orderItems.removeAt(index);
  }

  private createOrderItemFormGroup(item?: OrderItem): FormGroup {
    // Preselect first valid item if none provided
    const preselected = item?.inventoryItemId ?? this.filteredInventoryItems[0]?.id ?? null;

    return this.fb.group({
      id: [item?.id || ''],
      inventoryItemId: [preselected, [Validators.required]],
      itemName: [item?.itemName || ''],
      quantity: [item?.quantity ?? 1, [Validators.required, Validators.min(1)]],
      unitPrice: [item?.unitPrice ?? 0, [Validators.required, Validators.min(0.01)]],
      totalPrice: [item?.totalPrice ?? 0]
    });
  }

  private loadOrder(): void {
    if (!this.orderId) return;
    
    this.orderService.getOrder(this.orderId).subscribe({
      next: (order) => {
        if (!order) return;

        this.orderForm.patchValue({
          orderType: order.orderType,
          expectedDeliveryDate: order.expectedDeliveryDate
            ? new Date(order.expectedDeliveryDate).toISOString().split('T')[0]
            : '',
          status: order.status,
          createdBy: order.createdBy,
          notes: order.notes || ''
        });

        if (String(order.orderType) === 'SUPPLIER') {
          this.orderForm.patchValue({ supplierId: order.supplierId || '' });
        } else if (String(order.orderType) === 'CUSTOMER') {
          this.orderForm.patchValue({ customerId: order.customerId || '' });
        }

        this.updateFilteredItems();

        // Reset items and add from payload
        while (this.orderItems.length) this.orderItems.removeAt(0);

        (order.items || []).forEach((it) => {
          const g = this.createOrderItemFormGroup(it);
          this.orderItems.push(g);
        });

        // Ensure all rows conform to required category and are hydrated
        this.orderItems.controls.forEach((_, idx) => {
          this.ensureRowMatchesType(idx, true);
          this.onItemChange(idx);
        });

        if (this.orderItems.length === 0) this.addOrderItem();
      },
      error: (error) => {
        console.error('Error loading order:', error);
        this.snackBar.open('Failed to load order', 'Close', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  // Ensures selected item matches the required category; can auto-fix
  private ensureRowMatchesType(index: number, autoFix = false): void {
    const row = this.orderItems.at(index) as FormGroup;
    const ctrl = row.get('inventoryItemId');
    if (!ctrl) return;

    const required = this.currentRequiredCategory();
    if (!required) return;

    const selectedId = ctrl.value;
    const selected = this.inventoryItems.find(it => (it as any).id == selectedId);
    const selectedCat = selected ? this.normalizeCategory(selected.category) : null;

    const wrongType = selected && selectedCat !== required;

    if (wrongType && autoFix) {
      const replacement = this.filteredInventoryItems[0]?.id ?? null;
      ctrl.setValue(replacement, { emitEvent: false });
      this.onItemChange(index);
    } else {
      // If not autofixing, set/clear error
      ctrl.setErrors(wrongType ? { wrongType: true } : null);
      ctrl.markAsTouched();
    }
  }

  onOrderTypeChange(): void {
    // Reset supplier/customer
    this.orderForm.patchValue({ supplierId: '', customerId: '' });

    // Clear rows and start fresh (simplest UX), or you could try to re-map existing rows
    while (this.orderItems.length) this.orderItems.removeAt(0);

    this.updateFilteredItems();
    this.addOrderItem();
  }

  onItemChange(index: number): void {
    const row = this.orderItems.at(index) as FormGroup;
    const selectedId = row.get('inventoryItemId')?.value;

    if (selectedId == null) {
      row.patchValue({ itemName: '', unitPrice: 0, totalPrice: 0 }, { emitEvent: false });
      return;
    }

    const selectedItem = this.inventoryItems.find(it => (it as any).id == selectedId);

    if (selectedItem) {
      row.patchValue(
        {
          itemName: selectedItem.name,
          unitPrice: (selectedItem as any).unitPrice ?? 0
        },
        { emitEvent: false }
      );
      this.calculateItemTotal(index);
    }

    // Final guard: keep the row aligned with required category
    this.ensureRowMatchesType(index);
  }

  calculateItemTotal(index: number): void {
    const row = this.orderItems.at(index) as FormGroup;
    const quantity = +row.get('quantity')?.value || 0;
    const unitPrice = +row.get('unitPrice')?.value || 0;
    row.patchValue({ totalPrice: quantity * unitPrice }, { emitEvent: false });
  }

  getSubtotal(): number {
    return this.orderItems.controls.reduce((sum, item) => {
      return sum + (+item.get('totalPrice')?.value || 0);
    }, 0);
  }

  getTax(): number {
    return this.getSubtotal() * 0.08; // 8%
  }

  getTotalAmount(): number {
    return this.getSubtotal() + this.getTax();
  }

  onSubmit(): void {
    // validate each row once more
    this.orderItems.controls.forEach((_, idx) => this.ensureRowMatchesType(idx));

    if (this.orderForm.invalid || this.orderItems.length === 0) {
      this.orderForm.markAllAsTouched();
      this.orderItems.controls.forEach(item => item.markAllAsTouched());
      this.snackBar.open('Please fill in all required fields and add at least one item', 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.isLoading = true;

    const form = this.orderForm.getRawValue();

    const itemsDto = this.orderItems.controls.map((ctrl) => {
      const v = ctrl.getRawValue();
      return {
        inventoryItemId: v.inventoryItemId,
        quantity: Number(v.quantity),
        unitPrice: Number(v.unitPrice),
      };
    });

    const dto: any = {
      orderType: form.orderType, // 'SUPPLIER' | 'CUSTOMER'
      expectedDeliveryDate: form.expectedDeliveryDate
        ? new Date(form.expectedDeliveryDate).toISOString()
        : null,
      status: form.status,
      createdBy: form.createdBy,
      notes: form.notes || '',
      items: itemsDto,
      totalAmount: this.getTotalAmount(),
      orderDate: new Date().toISOString(),
    };

    if (form.orderType === 'SUPPLIER') {
      dto.supplierId = form.supplierId || null;
    } else {
      dto.customerId = form.customerId || null;
    }

    console.log('[CREATE ORDER] DTO =>', dto);

    const op$ = this.isEditMode
      ? this.orderService.updateOrder(this.orderId!, dto)
      : this.orderService.createOrder(dto);

    op$.subscribe({
      next: (response) => {
        this.isLoading = false;
        console.log('[CREATE/UPDATE ORDER] Response <=', response);
        this.snackBar.open(
          `Order ${this.isEditMode ? 'updated' : 'created'} successfully!`,
          'Close',
          { duration: 3000, panelClass: ['success-snackbar'] }
        );
        this.router.navigate(['/orders']);
      },
      error: (error) => {
        this.isLoading = false;
        console.error('[CREATE/UPDATE ORDER] Error <=', error);
        const msg =
          error?.error?.message ||
          error?.message ||
          (typeof error?.error === 'string' ? error.error : 'Server error');
        this.snackBar.open(`Failed to ${this.isEditMode ? 'update' : 'create'} order: ${msg}`, 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/orders']);
  }
}
