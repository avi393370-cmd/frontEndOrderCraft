import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html'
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
      name: ['', [Validators.required]],
      email: [{ value: '', disabled: true }],
      phoneNumber: [''],
      address: [''],
      role: [{ value: '', disabled: true }]
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.profileForm.patchValue({
          name: user.username,
          email: user.email,
          phoneNumber: user.phoneno|| '',
          address: user.address || '',
          role: this.getRoleDisplayName(user.role.roleName)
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
    const updateData = {
      name: this.profileForm.get('name')?.value,
      phoneNumber: this.profileForm.get('phoneNumber')?.value,
      address: this.profileForm.get('address')?.value,
      email:this.profileForm.get('email')?.value,
      role:this.profileForm.get('role')?.value,

    };

    this.authService.updateProfile(this.currentUser.user_id, updateData).subscribe({
      next: () => {
        this.isLoading = false;
        alert('Profile updated successfully!');
        // Optionally: this.profileForm.markAsPristine(); this.profileForm.markAsUntouched();
      },
      error: () => {
        this.isLoading = false;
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
}
