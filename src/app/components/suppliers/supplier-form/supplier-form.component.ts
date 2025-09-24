import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { SupplierService } from '../../../services/supplier.service';

@Component({
  selector: 'app-supplier-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

      <!-- Page header -->
      <div class="mb-6">
        <h2 class="text-2xl font-semibold text-gray-800">
          {{ isEditMode ? 'Edit' : 'Add New' }} Supplier
        </h2>
        <p class="text-gray-500">
          {{ isEditMode ? 'Update' : 'Create' }} supplier information and contact details
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- LEFT: form -->
        <div class="lg:col-span-2">
          <form [formGroup]="supplierForm" (ngSubmit)="onSubmit()" class="space-y-6">

            <!-- Basic Information -->
            <div class="bg-white rounded-xl shadow">
              <div class="px-6 py-4 border-b">
                <h5 class="text-lg font-semibold text-gray-800">Basic Information</h5>
              </div>
              <div class="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Supplier Name*</label>
                  <input formControlName="name" type="text" placeholder="Enter supplier name"
                         class="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"/>
                  <p *ngIf="supplierForm.get('name')?.hasError('required') && supplierForm.get('name')?.touched"
                     class="text-red-600 text-sm mt-1">Supplier name is required</p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Contact Person*</label>
                  <input formControlName="contactPerson" type="text" placeholder="Enter contact person"
                         class="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"/>
                  <p *ngIf="supplierForm.get('contactPerson')?.hasError('required') && supplierForm.get('contactPerson')?.touched"
                     class="text-red-600 text-sm mt-1">Contact person is required</p>
                </div>
              </div>

              <div class="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Email*</label>
                  <input formControlName="email" type="email" placeholder="Enter email"
                         class="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"/>
                  <p *ngIf="supplierForm.get('email')?.hasError('required') && supplierForm.get('email')?.touched"
                     class="text-red-600 text-sm mt-1">Email is required</p>
                  <p *ngIf="supplierForm.get('email')?.hasError('email') && supplierForm.get('email')?.touched"
                     class="text-red-600 text-sm mt-1">Invalid email format</p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Phone Number*</label>
                  <input formControlName="phoneNumber" type="text" placeholder="Enter phone number"
                         class="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"/>
                  <p *ngIf="supplierForm.get('phoneNumber')?.hasError('required') && supplierForm.get('phoneNumber')?.touched"
                     class="text-red-600 text-sm mt-1">Phone number is required</p>
                </div>
              </div>
            </div>

            <!-- Address Information -->
            <div class="bg-white rounded-xl shadow">
              <div class="px-6 py-4 border-b">
                <h5 class="text-lg font-semibold text-gray-800">Address Information*</h5>
              </div>
              <div class="p-6 space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Street Address*</label>
                  <input formControlName="address" type="text" placeholder="Enter address"
                         class="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"/>
                  <p *ngIf="supplierForm.get('address')?.hasError('required') && supplierForm.get('address')?.touched"
                     class="text-red-600 text-sm mt-1">Address is required</p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <input formControlName="city" placeholder="City" class="border rounded-lg px-3 py-2"/>
                    <p *ngIf="supplierForm.get('city')?.hasError('required') && supplierForm.get('city')?.touched"
                       class="text-red-600 text-sm mt-1">City is required</p>
                  </div>
                  <div>
                    <input formControlName="state" placeholder="State" class="border rounded-lg px-3 py-2"/>
                    <p *ngIf="supplierForm.get('state')?.hasError('required') && supplierForm.get('state')?.touched"
                       class="text-red-600 text-sm mt-1">State is required</p>
                  </div>
                  <div>
                    <input formControlName="zipCode" placeholder="ZIP" class="border rounded-lg px-3 py-2"/>
                    <p *ngIf="supplierForm.get('zipCode')?.hasError('required') && supplierForm.get('zipCode')?.touched"
                       class="text-red-600 text-sm mt-1">ZIP is required</p>
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <select formControlName="country" class="border rounded-lg px-3 py-2">
                      <option value="">Select Country*</option>
                      <option value="USA">United States</option>
                      <option value="Canada">Canada</option>
                      <option value="Mexico">Mexico</option>
                      <option value="India">India</option>
                    </select>
                    <p *ngIf="supplierForm.get('country')?.hasError('required') && supplierForm.get('country')?.touched"
                       class="text-red-600 text-sm mt-1">Country is required</p>
                  </div>

                  <div>
                    <select formControlName="status" class="border rounded-lg px-3 py-2">
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                      
                      <option value="PENDING_APPROVAL">Pending Approval</option>
                      <option value="BLACKLISTED">Blacklisted</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <!-- Billing (Payment Terms & Tax ID) -->
            <div class="bg-white rounded-xl shadow">
              <div class="px-6 py-4 border-b">
                <h5 class="text-lg font-semibold text-gray-800">Billing</h5>
              </div>
              <div class="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Payment Terms</label>
                  <select formControlName="paymentTerms" class="border rounded-lg px-3 py-2">
                    <option value="">Select terms</option>
                    <option value="Prepaid">Prepaid</option>
                    <option value="Net 15">Net 15</option>
                    <option value="Net 30">Net 30</option>
                    <option value="Net 45">Net 45</option>
                    <option value="Net 60">Net 60</option>
                  </select>
                  <p *ngIf="supplierForm.get('paymentTerms')?.hasError('required') && supplierForm.get('paymentTerms')?.touched"
                     class="text-red-600 text-sm mt-1">Payment terms are required</p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Tax ID</label>
                  <input formControlName="taxId" type="text" placeholder="Enter tax ID"
                         class="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"/>
                </div>
              </div>
            </div>

            <!-- Performance Rating -->
            <div class="bg-white rounded-xl shadow">
              <div class="px-6 py-4 border-b">
                <h5 class="text-lg font-semibold text-gray-800">Performance Rating</h5>
              </div>
              <div class="p-6">
                <label class="block font-medium text-gray-800 mb-2">
                  Supplier Rating: {{ supplierForm.get('rating')?.value }}/5
                </label>
                <input type="range" min="1" max="5" step="0.1" formControlName="rating"
                       class="w-full accent-yellow-400"/>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex justify-end gap-3 pt-6 border-t">
              <button type="button" (click)="goBack()" class="px-4 py-2 rounded-lg border bg-gray-50 hover:bg-gray-100">
                Cancel
              </button>
              <button type="submit" 
                      class="px-6 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                      [disabled]="supplierForm.invalid || isLoading">
                {{ isLoading ? 'Saving...' : (isEditMode ? 'Update Supplier' : 'Save Supplier') }}
              </button>
            </div>
          </form>
        </div>

        <!-- RIGHT: summary -->
        <div class="space-y-6">
          <div class="bg-white rounded-xl shadow p-6">
            <h5 class="text-lg font-semibold text-gray-800 mb-4">Supplier Summary</h5>
            <p *ngIf="supplierForm.get('name')?.value"><strong>Name:</strong> {{supplierForm.get('name')?.value}}</p>
            <p *ngIf="supplierForm.get('contactPerson')?.value"><strong>Contact:</strong> {{supplierForm.get('contactPerson')?.value}}</p>
            <p *ngIf="supplierForm.get('status')?.value"><strong>Status:</strong> {{getStatusDisplayName(supplierForm.get('status')?.value)}}</p>
            <p *ngIf="supplierForm.get('paymentTerms')?.value"><strong>Terms:</strong> {{supplierForm.get('paymentTerms')?.value}}</p>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [``]
})
export class SupplierFormComponent implements OnInit {
  supplierForm: FormGroup;
  isEditMode = false;
  isLoading = false;

 supplierId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private supplierService: SupplierService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    this.supplierForm = this.fb.group({
      name: ['', Validators.required],
      contactPerson: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', Validators.required],
      address: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      zipCode: ['', Validators.required],
      country: ['', Validators.required],
      taxId: [''],
      paymentTerms: ['', Validators.required], // now required & present in UI
      status: ['ACTIVE', Validators.required],
      rating: [3.0, [Validators.required, Validators.min(1), Validators.max(5)]]
    });
  }

  ngOnInit(): void {
    this.supplierId = this.route.snapshot.paramMap.get('id');
    console.log(this.supplierId)
    if (this.supplierId) {
      this.isEditMode = true;
      this.loadSupplier();
    }
  }
private loadSupplier(): void {
  if (!this.supplierId) return;

  this.supplierService.getSupplierById(this.supplierId).subscribe({
    next: (supplier) => {
      if (supplier) {
        this.supplierForm.patchValue({
          name: supplier.name,
          contactPerson: supplier.contactPerson,
          email: supplier.email,
          phoneNumber: supplier.phoneNumber,
          address: supplier.address,
          city: supplier.city,
          state: supplier.state,
          zipCode: supplier.zipCode,
          country: supplier.country,
          taxId: supplier.taxId,
          paymentTerms: supplier.paymentTerms,
          status: supplier.status,
          rating: supplier.rating
        });
      }
    },
    error: (err) => {
      console.error('Failed to load supplier', err);
    }
  });
}


  onSubmit(): void {
    if (this.supplierForm.invalid) {
      this.supplierForm.markAllAsTouched(); // show errors
      return;
    }
    this.isLoading = true;
    const formData = this.supplierForm.value;
    const op$ = this.isEditMode
      ? this.supplierService.updateSupplier(this.supplierId!, formData)
      : this.supplierService.createSupplier(formData);

    op$.subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/suppliers']);
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/suppliers']);
  }

  getStatusDisplayName(status: string): string {
    const statusMap: Record<string, string> = {
      active: 'Active',
      inactive: 'Inactive',
      blacklisted: 'Blacklisted',
      pending_approval: 'Pending Approval'
    };
    return statusMap[status] || status;
  }
}
