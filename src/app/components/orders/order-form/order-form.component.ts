import { Component, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
  ReactiveFormsModule,
  AbstractControl,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { DeliveryAfterOrderValidator } from './DeliveryAfterOrderValidator';
import { DummyPaymentComponent } from '../dummy-payment/dummy-payment.component';
import { ProcurementService } from '../../../services/procurement.service';

@Component({
  selector: 'app-create-order',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
    DummyPaymentComponent,
  ],
  templateUrl: './order-form.component.html'
})
export class OrderFormComponent implements OnInit {
  orderForm: FormGroup;

  products: { id: number; name: string; productUnitPrice: number }[] = [];
  rawMaterials: { id: number; name: string; price: number }[] = [];
  customers: { id: number; name: string }[] = [];
  suppliers: { id: number; name: string }[] = [];

  showPaymentModal = false;
  pendingPayload: any = null;
  totalAmount = 0;

  constructor(
    private fb: FormBuilder,
    private procurementService: ProcurementService
  ) {
    this.orderForm = this.createOrderForm();
  }

  ngOnInit(): void {
    this.fetchDropdownData();
    this.addItem();
  }

  private createOrderForm(): FormGroup {
    return this.fb.group(
      {
        orderType: ['', Validators.required],
        customerId: [''],
        supplierId: [null, [Validators.required, Validators.min(1)]],
        orderDate: ['', Validators.required],
        expectedDelivery: ['', Validators.required],
        deliveryStatus: ['PENDING', Validators.required],
        items: this.fb.array([]),
      },
      { validators: DeliveryAfterOrderValidator }
    );
  }

  get items(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

  isCustomerOrder(): boolean {
    return this.orderForm.get('orderType')?.value === 'CUSTOMER';
  }

  onOrderTypeChange(): void {
    const customerIdControl = this.orderForm.get('customerId');
    const supplierIdControl = this.orderForm.get('supplierId');

    if (this.isCustomerOrder()) {
      customerIdControl?.setValidators([Validators.required, Validators.min(1)]);
      supplierIdControl?.clearValidators();
    } else {
      customerIdControl?.clearValidators();
      supplierIdControl?.setValidators([Validators.required, Validators.min(1)]);
    }

    customerIdControl?.updateValueAndValidity();
    supplierIdControl?.updateValueAndValidity();

    // Reset and add new item
    this.items.clear();
    this.addItem();
  }

  private createItemGroup(): FormGroup {
    return this.fb.group({
      quantity: [1, [Validators.required, Validators.min(1)]],
      cost: [{ value: 0, disabled: false }, [Validators.required, Validators.min(0)]],
      unitPrice: [0],
      productId: [null],
      rawMaterialId: [null],
    });
  }

  addItem(): void {
    this.items.push(this.createItemGroup());
  }

  removeItem(index: number): void {
    if (this.items.length > 1) {
      this.items.removeAt(index);
      this.calculateTotalAmount();
    }
  }

  private fetchDropdownData(): void {
    // Fetch products
    this.procurementService.getAllProducts().subscribe({
      next: (data:any) => {
        this.products = data.map((p: any) => ({
          id: p.productId,
          name: p.productName,
          productUnitPrice: p.productUnitPrice || 0,
        }));
      },
      error: (error:any) => console.error('Error fetching products:', error)
    });

    // Fetch raw materials
    this.procurementService.getAllRawMaterials().subscribe({
      next: (data:any) => {
        this.rawMaterials = data.map((r: any) => ({
          id: r.raw_material_id,
          name: r.material_name,
          price: r.price || 0,
        }));
      },
      error: (error:any) => console.error('Error fetching raw materials:', error)
    });

    // Fetch customers
    this.procurementService.getAllCustomers().subscribe({
      next: (data:any) => {
        this.customers = data.map((c: any) => ({
          id: c.cust_id,
          name: c.cust_name,
        }));
      },
      error: (error:any) => console.error('Error fetching customers:', error)
    });

    // Fetch suppliers - FIXED: Check the actual API response structure
    this.procurementService.getAllSuppliers().subscribe({
      next: (data:any) => {
        console.log('Suppliers API Response:', data); // Debug log
        this.suppliers = data.map((s: any) => ({
          id: s.supplierId || s.supplier_id, // Try both possible property names
          name: s.supplierName || s.supplier_name || s.name,
        }));
        console.log('Mapped Suppliers:', this.suppliers); // Debug log
      },
      error: (error:any) => console.error('Error fetching suppliers:', error)
    });
  }

  onProductSelect(index: number): void {
    const itemGroup = this.items.at(index) as FormGroup;
    const productId = itemGroup.get('productId')?.value;

    const selectedProduct = this.products.find(p => p.id === productId);
    this.updateItemPrice(itemGroup, selectedProduct?.productUnitPrice);
  }

  onRawMaterialSelect(index: number): void {
    const itemGroup = this.items.at(index) as FormGroup;
    const rawMaterialId = itemGroup.get('rawMaterialId')?.value;

    const selectedMaterial = this.rawMaterials.find(r => r.id === rawMaterialId);
    this.updateItemPrice(itemGroup, selectedMaterial?.price);
  }

  private updateItemPrice(itemGroup: FormGroup, unitPrice: number = 0): void {
    itemGroup.get('unitPrice')?.setValue(unitPrice);
    this.updateItemCost(itemGroup);
  }

  onQuantityChange(index: number): void {
    const itemGroup = this.items.at(index) as FormGroup;
    this.updateItemCost(itemGroup);
  }

  private updateItemCost(itemGroup: FormGroup): void {
    const quantity = itemGroup.get('quantity')?.value || 1;
    const unitPrice = itemGroup.get('unitPrice')?.value || 0;
    const cost = quantity * unitPrice;
    
    itemGroup.get('cost')?.setValue(cost, { emitEvent: false });
    this.calculateTotalAmount();
  }

  private calculateTotalAmount(): void {
    const items = this.orderForm.value.items || [];
    this.totalAmount = items.reduce((sum: number, item: any) => {
      return sum + (Number(item.cost) || 0);
    }, 0);
  }

  handlePaymentSuccess(): void {
    this.showPaymentModal = false;

    if (!this.pendingPayload) return;

    this.procurementService.createOrder(this.pendingPayload).subscribe({
      next: () => {
        alert('✅ Order created successfully!');
        this.resetForm();
        this.pendingPayload = null;
      },
      error: (error:any) => {
        console.error('Error creating order:', error);
        alert('❌ Error creating order');
        this.pendingPayload = null;
      },
    });
  }

  handlePaymentFailure(): void {
    this.showPaymentModal = false;
    alert('❌ Payment failed. Order not created.');
    this.pendingPayload = null;
  }

  submitOrder(): void {
    if (this.orderForm.invalid) {
      this.markFormGroupTouched(this.orderForm);
      return;
    }

    this.calculateTotalAmount();

    const formValue = this.orderForm.getRawValue(); // Use getRawValue() to include disabled controls
    const isCustomer = formValue.orderType === 'CUSTOMER';

    const itemsPayload = formValue.items.map((item: any) => {
      const payload: any = {
        quantity: item.quantity,
        cost: item.cost,
      };

      if (isCustomer && item.productId) {
        payload.product = { productId: item.productId };
      } else if (!isCustomer && item.rawMaterialId) {
        payload.rawmaterial = { raw_material_id: item.rawMaterialId };
      }

      return payload;
    });

    const payload: any = {
      ordertype: formValue.orderType,
      orderDate: formValue.orderDate,
      expectedDelivery: formValue.expectedDelivery,
      deliveryStatus: formValue.deliveryStatus,
      items: itemsPayload,
      supplier: { supplier_id: formValue.supplierId },
    };

    if (isCustomer) {
      payload.customer = { cust_id: formValue.customerId };
    }

    this.pendingPayload = payload;
    this.showPaymentModal = true;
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

  resetForm(): void {
    this.orderForm.reset({
      orderType: '',
      customerId: '',
      supplierId: null,
      orderDate: '',
      expectedDelivery: '',
      deliveryStatus: 'PENDING',
    });
    this.items.clear();
    this.addItem();
  }

  // Helper methods for template validation
  isFieldInvalid(fieldName: string): boolean {
    const field = this.orderForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  isFieldRequired(fieldName: string): boolean {
    const field = this.orderForm.get(fieldName);
    return !!(field && field.errors?.['required']);
  }
}