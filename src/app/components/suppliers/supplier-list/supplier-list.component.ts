import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SupplierService } from '../../../services/supplier.service';
import { AuthService } from '../../../services/auth.service';
import { SupplierResponse } from '../../../models/supplier.model';

@Component({
  selector: 'app-supplier-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatIconModule
  ],
  templateUrl: './supplier-list.component.html'
})
export class SupplierListComponent implements OnInit {
  suppliers: SupplierResponse[] = [];
  filteredSuppliers: SupplierResponse[] = [];
  searchTerm = '';
  selectedStatus = '';
  selectedRating = '';
  selectedCountry = '';

  Math = Math;
  isLoading = false;
  isDownloading = false;

  constructor(
    private supplierService: SupplierService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadSuppliers();
  }

  canManageSuppliers(): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;
    
    const role = currentUser.role.roleName.replace("ROLE_", "").toLowerCase();
    return role === 'procurement_officer' || role === 'admin';
  }

  private loadSuppliers(): void {
    this.isLoading = true;
    this.supplierService.getSuppliers().subscribe({
      next: (suppliers) => {
        this.suppliers = suppliers;
        this.filteredSuppliers = suppliers;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load suppliers', err);
        this.isLoading = false;
        alert('Failed to load suppliers');
      }
    });
  }

  applyFilter(): void {
    this.filteredSuppliers = this.suppliers.filter(supplier => {
      const matchesSearch = !this.searchTerm ||
        supplier.supplierName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        supplier.contactName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        supplier.contactEmail.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        supplier.phone.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesRating = !this.selectedRating || 
        supplier.rating >= parseInt(this.selectedRating, 10);

      const matchesCountry = !this.selectedCountry || 
        supplier.address?.addressCountry === this.selectedCountry;

      return matchesSearch && matchesRating && matchesCountry;
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.selectedRating = '';
    this.selectedCountry = '';
    this.filteredSuppliers = this.suppliers;
  }

  deleteSupplier(supplierId: number): void {
    if (confirm('Are you sure you want to delete this supplier? This action cannot be undone.')) {
      this.supplierService.deleteSupplier(supplierId).subscribe({
        next: () => {
          this.loadSuppliers();
          alert('Supplier deleted successfully');
        },
        error: (err) => {
          console.error('Failed to delete supplier', err);
          alert('Failed to delete supplier');
        }
      });
    }
  }

  getStarArray(rating: number): boolean[] {
    return Array.from({ length: 5 }, (_, i) => i < Math.round(rating));
  }

  // Contract management methods
  downloadContract(supplier: SupplierResponse): void {
    if (!supplier.contractFile) {
      alert('No contract available for this supplier');
      return;
    }

    this.isDownloading = true;
    this.supplierService.downloadContract(supplier.supplierId).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `contract_${supplier.supplierName.replace(/\s+/g, '_')}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.isDownloading = false;
      },
      error: (err) => {
        console.error('Failed to download contract', err);
        alert('Failed to download contract');
        this.isDownloading = false;
      }
    });
  }

  viewContract(supplier: SupplierResponse): void {
    if (!supplier.contractFile) {
      alert('No contract available for this supplier');
      return;
    }

    this.isDownloading = true;
    this.supplierService.downloadContract(supplier.supplierId).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        this.isDownloading = false;
      },
      error: (err) => {
        console.error('Failed to view contract', err);
        alert('Failed to view contract');
        this.isDownloading = false;
      }
    });
  }

  generateContract(supplier: SupplierResponse): void {
    this.isDownloading = true;
    this.supplierService.generateContract(supplier.supplierId).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `generated_contract_${supplier.supplierName.replace(/\s+/g, '_')}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.isDownloading = false;
      },
      error: (err) => {
        console.error('Failed to generate contract', err);
        alert('Failed to generate contract');
        this.isDownloading = false;
      }
    });
  }

  // Stats calculation methods
  getAverageRating(): number {
    if (this.suppliers.length === 0) return 0;
    const total = this.suppliers.reduce((sum, supplier) => sum + supplier.rating, 0);
    return Math.round((total / this.suppliers.length) * 10) / 10;
  }

  getSuppliersWithContracts(): number {
    return this.suppliers.filter(s => s.contractFile).length;
  }

  getActiveSuppliersCount(): number {
    return this.suppliers.length;
  }

  getContractFileName(supplier: SupplierResponse): string {
    if (!supplier.contractFile) return '';
    const parts = supplier.contractFile.split(/[\\/]/);
    return parts[parts.length - 1] || 'contract.pdf';
  }

  shortenText(text: string, length: number = 20): string {
    if (!text) return '';
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
  }

  exportToCSV(): void {
    const headers = ['Supplier ID', 'Supplier Name', 'Contact Name', 'Email', 'Phone', 'City', 'State', 'Country', 'Rating', 'Contract File'];
    const csvContent = [
      headers.join(','),
      ...this.filteredSuppliers.map(s => [
        s.supplierId,
        `"${s.supplierName}"`,
        `"${s.contactName}"`,
        `"${s.contactEmail}"`,
        `"${s.phone}"`,
        `"${s.address?.addressCity || ''}"`,
        `"${s.address?.addressState || ''}"`,
        `"${s.address?.addressCountry || ''}"`,
        s.rating,
        `"${s.contractFile || 'No contract'}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `suppliers_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}