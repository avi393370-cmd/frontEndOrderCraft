import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  registerForm: FormGroup;
  isLoading = false;
  hidePassword = true;

  // Role mapping based on your backend
  roleMap = {
    'INVENTORY_MANAGER': { role_id: 4, roleName: 'INVENTORY_MANAGER' },
    'PROCUREMENT_OFFICER': { role_id: 2, roleName: 'PROCUREMENT_OFFICER' },
    'PRODUCTION_MANAGER': { role_id: 3, roleName: 'PRODUCTION_MANAGER' },
    'SUPPLIER': { role_id: 5, roleName: 'SUPPLIER' }
  };

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      // User basic info
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      phoneno: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      role: ['', [Validators.required]],
    });
  }

  // Convenience getters for form controls
  get username() { return this.registerForm.get('username'); }
  get email() { return this.registerForm.get('email'); }
  get password() { return this.registerForm.get('password'); }
  get phoneno() { return this.registerForm.get('phoneno'); }
  get role() { return this.registerForm.get('role'); }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    
    // Get the selected role key from form
    const selectedRoleKey = this.registerForm.value.role;
    
    // Prepare the data in the format expected by backend - sending only roleId
    const formData = {
      username: this.registerForm.value.username,
      email: this.registerForm.value.email,
      password: this.registerForm.value.password,
      phoneno: Number(this.registerForm.value.phoneno),
      roleId: this.roleMap[selectedRoleKey as keyof typeof this.roleMap].role_id, // Only send role_id
    };

    console.log('Registration data:', formData);
    
    this.authService.register(formData).subscribe({
      next: () => {
        this.isLoading = false;
        alert('Registration successful! Please check your email for credentials and wait for admin approval.');
        this.router.navigate(['/login']);
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Registration error:', error);
        alert(error.error?.message || 'Registration failed. Please try again.');
      }
    });
  }

  togglePassword(): void {
    this.hidePassword = !this.hidePassword;
  }
}