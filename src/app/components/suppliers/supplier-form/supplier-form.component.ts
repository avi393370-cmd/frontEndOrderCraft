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
  supplierId: number | null = null;
  uploadedFile: File | null = null;
  existingContractFile: string | null = null;
  isDragging = false;
  maxFileSize = 10 * 1024 * 1024; // 10MB
  isUploadingContract = false;

  constructor(
    private fb: FormBuilder,
    private supplierService: SupplierService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    this.supplierForm = this.fb.group({
      supplierName: ['', [Validators.required, Validators.minLength(2)]],
      contactName: ['', [Validators.required, Validators.minLength(2)]],
      contactEmail: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      address: this.fb.group({
        addressStreet: ['', Validators.required],
        addressCity: ['', Validators.required],
        addressState: ['', Validators.required],
        addressPostalCode: ['', Validators.required],
        addressCountry: ['India', Validators.required]
      }),
      rating: [3.0, [Validators.required, Validators.min(1), Validators.max(5)]]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.supplierId = +id;
      this.loadSupplier();
    }
  }

  private loadSupplier(): void {
    if (!this.supplierId) return;

    this.isLoading = true;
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

          if (supplier.address) {
            this.supplierForm.get('address')?.patchValue({
              addressStreet: supplier.address.addressStreet || '',
              addressCity: supplier.address.addressCity || '',
              addressState: supplier.address.addressState || '',
              addressPostalCode: supplier.address.addressPostalCode || '',
              addressCountry: supplier.address.addressCountry || 'USA'
            });
          }

          // Store existing contract file info
          this.existingContractFile = supplier.contractFile || null;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load supplier', err);
        this.isLoading = false;
        alert('Failed to load supplier details');
      }
    });
  }

  // File upload methods
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.processFile(input.files[0]);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      this.processFile(event.dataTransfer.files[0]);
    }
  }

  private processFile(file: File): void {
    // Validate file size
    if (file.size > this.maxFileSize) {
      alert(`File "${file.name}" exceeds 10MB limit`);
      return;
    }

    // Validate file type - only PDF allowed
    const allowedTypes = ['application/pdf'];
    const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
    
    if (!allowedTypes.includes(file.type) && fileExtension !== 'pdf') {
      alert('Please upload PDF files only');
      return;
    }

    this.uploadedFile = file;
    // Clear existing file reference since we're uploading a new one
    this.existingContractFile = null;
  }

  removeFile(): void {
    this.uploadedFile = null;
    if (this.isEditMode) {
      // In edit mode, clearing the file means we want to remove the existing contract
      this.existingContractFile = null;
    }
  }

  getStarRating(): number {
    const rating = this.supplierForm.get('rating')?.value || 0;
    return Math.round(rating);
  }

  async onSubmit(): Promise<void> {
    if (this.supplierForm.invalid) {
      this.supplierForm.markAllAsTouched();
      
      // Scroll to first error
      const firstError = document.querySelector('.ng-invalid');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      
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

    try {
      let supplier:any;
      
      if (this.isEditMode && this.supplierId) {
        // Update existing supplier
        supplier = await this.supplierService.updateSupplier(this.supplierId, requestDto).toPromise();
        
        // Upload contract if new file is selected
        if (this.uploadedFile) {
          this.isUploadingContract = true;
          await this.supplierService.uploadContract(this.supplierId, this.uploadedFile).toPromise();
        }
      } else {
        // Create new supplier
        supplier = await this.supplierService.createSupplier(requestDto).toPromise();
        
        // Upload contract if file is selected
        if (this.uploadedFile && supplier.supplier_id) {
          this.isUploadingContract = true;
          await this.supplierService.uploadContract(supplier.supplier_id, this.uploadedFile).toPromise();
        }
      }

      this.isLoading = false;
      this.isUploadingContract = false;
      alert(`Supplier ${this.isEditMode ? 'updated' : 'created'} successfully!`);
      this.router.navigate(['/suppliers']);
      
    } catch (err: any) {
      console.error('Failed to save supplier', err);
      this.isLoading = false;
      this.isUploadingContract = false;
      
      let errorMessage = `Failed to ${this.isEditMode ? 'update' : 'create'} supplier. Please try again.`;
      
      // Handle specific backend errors
      if (err.status === 409) {
        if (err.error?.message?.includes('email') || err.error?.includes('email')) {
          errorMessage = 'A supplier with this email already exists!';
        } else if (err.error?.message?.includes('phone') || err.error?.includes('phone')) {
          errorMessage = 'A supplier with this phone already exists!';
        }
      } else if (err.status === 400) {
        errorMessage = 'Invalid data provided. Please check all fields.';
      }
      
      alert(errorMessage);
    }
  }

  goBack(): void {
    if (this.supplierForm.dirty || this.uploadedFile) {
      if (confirm('You have unsaved changes. Are you sure you want to leave?')) {
        this.router.navigate(['/suppliers']);
      }
    } else {
      this.router.navigate(['/suppliers']);
    }
  }

  // Helper to get file name for display
  getFileName(): string {
    if (this.uploadedFile) {
      return this.uploadedFile.name;
    } else if (this.existingContractFile) {
      // Extract just the filename from the path
      return this.existingContractFile.split(/[\\/]/).pop() || 'Contract.pdf';
    }
    return '';
  }

  // Helper to get file size for display
  getFileSize(): string {
    if (this.uploadedFile) {
      return (this.uploadedFile.size / 1024 / 1024).toFixed(2) + ' MB';
    }
    return '';
  }

  // Check if form has unsaved changes
  hasUnsavedChanges(): boolean {
    return this.supplierForm.dirty || !!this.uploadedFile;
  }
}