import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
  }

  get username() { return this.loginForm.get('username')!; }
  get password() { return this.loginForm.get('password')!; }

  togglePassword(): void {
    this.hidePassword = !this.hidePassword;
  }
onSubmit(): void {
  if (this.loginForm.invalid) {
    this.loginForm.markAllAsTouched();
    return;
  }
  
  this.isLoading = true;
  this.authService.login(this.loginForm.value).subscribe({
    next: (res) => {
      this.isLoading = false;
      console.log('Login response:', res);
      
      // Use AuthService role checking methods
      if (this.authService.isAdmin()) {
        this.router.navigate(['/users']);
      } else {
        this.router.navigate(['/dashboard']);
      }
    },
    error: (error) => {
      this.isLoading = false;
      console.error('Login error:', error);
      alert('Login failed. Please check your credentials.');
    }
  });
}

  private navigateByRole(roleName: string): void {
    const normalizedRole = roleName.toLowerCase();
    
    switch (normalizedRole) {
      case 'role_admin':
      case 'admin':
        this.router.navigate(['/users']);
        break;
      case 'role_user':
      case 'user':
        this.router.navigate(['/dashboard']);
        break;
      case 'role_moderator':
      case 'moderator':
        this.router.navigate(['/moderator']);
        break;
      default:
        console.warn(`Unknown role: ${roleName}, navigating to default dashboard`);
        this.router.navigate(['/dashboard']);
        break;
    }
  }

  // Alternative approach using AuthService methods
  private navigateUsingAuthService(): void {
    if (this.authService.isAdmin()) {
      this.router.navigate(['/users']);
    } else if (this.authService.isUser()) {
      this.router.navigate(['/dashboard']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }
}