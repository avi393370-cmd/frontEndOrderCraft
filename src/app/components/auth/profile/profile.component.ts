import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrls:['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  currentUser: User | null = null;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.profileForm = this.fb.group({
      username: ['', [Validators.required]],
      email: [{ value: '', disabled: true }],
      phoneno: [''],
      role: [{ value: '', disabled: true }],
      // Address as a form group
      address: this.fb.group({
        addressStreet: [''],
        addressCity: [''],
        addressState: [''],
        addressPostalCode: [''],
        addressCountry: ['']
      })
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.profileForm.patchValue({
          username: user.username,
          email: user.email,
          phoneno: user.phoneno || '',
          role: this.getRoleDisplayName(user.role.roleName.toLowerCase().replace('ROLE_','')),
          // Patch address object
          address: {
            addressStreet: user.address?.addressStreet || '',
            addressCity: user.address?.addressCity || '',
            addressState: user.address?.addressState || '',
            addressPostalCode: user.address?.addressPostalCode || '',
            addressCountry: user.address?.addressCountry || ''
          }
        });
      }
    });
  }

  updateProfile(): void {
    if (this.profileForm.invalid || !this.currentUser) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    
    // Prepare update data with proper address structure
    const updateData = {
      username: this.profileForm.get('username')?.value,
      phoneno: this.profileForm.get('phoneno')?.value,
      email: this.profileForm.get('email')?.value,
     
      address: this.profileForm.get('address')?.value
    };

    this.authService.updateProfile(this.currentUser.user_id, updateData).subscribe({
      next: (updatedUser) => {
        this.isLoading = false;
        alert('Profile updated successfully!');
        // Update current user with the response
        this.currentUser = updatedUser;
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Update error:', error);
        alert('Failed to update profile');
      }
    });
  }

  changePassword(): void {
    alert('Password change feature coming soon!');
  }

  enableTwoFactor(): void {
    alert('Two-factor authentication feature coming soon!');
  }

  getRoleDisplayName(role: string): string {
    const roleMap: Record<string, string> = {
      admin: 'Administrator',
      inventory_manager: 'Inventory Manager',
      procurement_officer: 'Procurement Officer',
      production_manager: 'Production Manager',
      accounts_manager: 'Accounts Manager'
    };
    return roleMap[role] || role;
  }

  // Helper to get address form group for easier access in template
  get addressForm(): FormGroup {
    return this.profileForm.get('address') as FormGroup;
  }
}