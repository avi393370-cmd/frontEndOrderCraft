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
  step = 1; // 1 = email, 2 = email + OTP, 3 = email + new password, 4 = success
  emailForm: FormGroup;
  otpForm: FormGroup;
  passwordForm: FormGroup;
  isLoading = false;
  hidePassword = true;
  hideConfirmPassword = true;
  errorMessage = '';
  successMessage = '';
  otpResendEnabled = false;
  otpResendTimer = 30;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });

    this.passwordForm = this.fb.group({
      newPassword: ['', [
        Validators.required, 
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/)
      ]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  // Step 1: Send OTP to email
  sendOTP(): void {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }
    
    this.isLoading = true;
    this.errorMessage = '';
    const email = this.emailForm.get('email')?.value;

    this.authService.initiatePasswordReset(email).subscribe({
      next: () => {
        this.isLoading = false;
        this.step = 2;
        this.startOtpResendTimer();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.message || 'Failed to send OTP. Please try again.';
      }
    });
  }

  // Step 2: Verify OTP
  verifyOTP(): void {
    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      return;
    }
    
    this.isLoading = true;
    this.errorMessage = '';
    const email = this.emailForm.get('email')?.value;
    const otp = this.otpForm.get('otp')?.value;

    this.authService.verifyOtp(email, otp).subscribe({
      next: () => {
        this.isLoading = false;
        this.step = 3;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.message || 'Invalid OTP. Please try again.';
      }
    });
  }

  // Step 3: Reset Password
  resetPassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    
    this.isLoading = true;
    this.errorMessage = '';
    const email = this.emailForm.get('email')?.value;
    const newPassword = this.passwordForm.get('newPassword')?.value;

    this.authService.resetPassword(email, newPassword).subscribe({
      next: () => {
        this.isLoading = false;
        this.step = 4;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.message || 'Failed to reset password. Please try again.';
      }
    });
  }

  // OTP Resend functionality
  resendOTP(): void {
    if (!this.otpResendEnabled) return;
    
    this.sendOTP();
    this.otpResendEnabled = false;
    this.otpResendTimer = 30;
  }

  private startOtpResendTimer(): void {
    const timer = setInterval(() => {
      this.otpResendTimer--;
      if (this.otpResendTimer <= 0) {
        this.otpResendEnabled = true;
        clearInterval(timer);
      }
    }, 1000);
  }

  // Navigation methods
  goBackToEmail(): void {
    this.step = 1;
    this.errorMessage = '';
  }

  goBackToOTP(): void {
    this.step = 2;
    this.errorMessage = '';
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