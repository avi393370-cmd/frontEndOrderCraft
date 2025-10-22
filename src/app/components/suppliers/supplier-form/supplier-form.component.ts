import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { SupplierService } from '../../../services/supplier.service';
import { SupplierRequest, SupplierResponse } from '../../../models/supplier.model';

@Component({
  selector: 'app-supplier-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './supplier-form.component.html',
  styleUrls: []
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
      supplierName: ['', Validators.required],
      contactName: ['', Validators.required],
      contactEmail: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      address: this.fb.group({
        addressStreet: ['', Validators.required],
        addressCity: ['', Validators.required],
        addressState: ['', Validators.required],
        addressPostalCode: ['', Validators.required],
        addressCountry: ['', Validators.required]
      }),
      rating: [3.0, [Validators.required, Validators.min(1), Validators.max(5)]]
    });
  }

  ngOnInit(): void {
    this.supplierId = this.route.snapshot.paramMap.get('id');
    if (this.supplierId) {
      this.isEditMode = true;
      this.loadSupplier();
    }
  }

  private loadSupplier(): void {
    if (!this.supplierId) return;

    this.supplierService.getSupplierById(this.supplierId).subscribe({
      next: (supplier: SupplierResponse) => {
        if (supplier) {
          this.supplierForm.patchValue({
            supplierName: supplier.supplierName,
            contactName: supplier.contactName,
            contactEmail: supplier.contactEmail,
            phone: supplier.phone,
            rating: supplier.rating || 3
          });

          this.supplierForm.get('address')?.patchValue({
            addressStreet: supplier.address?.addressStreet || '',
            addressCity: supplier.address?.addressCity || '',
            addressState: supplier.address?.addressState || '',
            addressPostalCode: supplier.address?.addressPostalCode || '',
            addressCountry: supplier.address?.addressCountry || ''
          });
        }
      },
      error: (err) => console.error('Failed to load supplier', err)
    });
  }

  onSubmit(): void {
    if (this.supplierForm.invalid) {
      this.supplierForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const formData = this.supplierForm.value;

    const requestDto: SupplierRequest = {
      supplierName: formData.supplierName,
      contactName: formData.contactName,
      contactEmail: formData.contactEmail,
      phone: formData.phone,
      rating: formData.rating,
      address: {
        addressStreet: formData.address.addressStreet,
        addressCity: formData.address.addressCity,
        addressState: formData.address.addressState,
        addressPostalCode: formData.address.addressPostalCode,
        addressCountry: formData.address.addressCountry
      }
    };

    const operation$ = this.isEditMode
      ? this.supplierService.updateSupplier(this.supplierId!, requestDto)
      : this.supplierService.createSupplier(requestDto);

    operation$.subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/suppliers']);
      },
      error: (err) => {
        console.error('Failed to save supplier', err);
        this.isLoading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/suppliers']);
  }
}
