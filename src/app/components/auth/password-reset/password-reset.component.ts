import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-password-reset',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './password-reset.component.html'
})
export class PasswordResetComponent {
  step = 1; // 1 = email, 2 = OTP + new password, 3 = success
  emailForm: FormGroup;
  resetForm: FormGroup;
  isLoading = false;
  hidePassword = true;
  hideConfirmPassword = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });

    this.resetForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      newPassword: ['', [
        Validators.required, 
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/)
      ]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  sendOTP(): void {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    const email = this.emailForm.get('email')?.value;

    this.authService.initiatePasswordReset(email).subscribe({
      next: () => {
        this.isLoading = false;
        this.step = 2;
      },
      error: () => {
        this.isLoading = false;
        alert('Failed to send OTP');
      }
    });
  }

  resetPassword(): void {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    const email = this.emailForm.get('email')?.value;
    const otp = this.resetForm.get('otp')?.value;
    const newPassword = this.resetForm.get('newPassword')?.value;

    this.authService.verifyOTPAndResetPassword(email, otp, newPassword).subscribe({
      next: () => {
        this.isLoading = false;
        this.step = 3;
      },
      error: () => {
        this.isLoading = false;
        alert('Failed to reset password');
      }
    });
  }

  private passwordMatchValidator(form: FormGroup) {
    const password = form.get('newPassword');
    const confirmPassword = form.get('confirmPassword');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ mismatch: true });
    } else if (confirmPassword?.hasError('mismatch')) {
      confirmPassword.setErrors(null);
    }
    return null;
  }
}
