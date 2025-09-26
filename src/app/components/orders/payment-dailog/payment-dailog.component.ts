import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { PaymentMethod } from '../../../models/order.model';
 
@Component({
  selector: 'app-payment-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule
  ],
  template: `
    <div class="payment-dialog">
      <h2 mat-dialog-title>Process Payment</h2>
     
      <mat-dialog-content>
        <!-- Payment Summary -->
        <div class="payment-summary mb-4">
          <div class="summary-row">
            <span>Order Number:</span>
            <strong>{{data.order.orderNumber}}</strong>
          </div>
          <div class="summary-row">
            <span>Total Amount:</span>
            <strong>\${{data.paymentPlan.totalAmount | number:'1.2-2'}}</strong>
          </div>
          <div class="summary-row">
            <span>Paid Amount:</span>
            <span>\${{data.paymentPlan.paidAmount | number:'1.2-2'}}</span>
          </div>
          <div class="summary-row">
            <span>Remaining:</span>
            <strong class="text-primary">\${{data.paymentPlan.remainingAmount | number:'1.2-2'}}</strong>
          </div>
         
          <div class="payment-progress mt-3">
            <mat-progress-bar
              mode="determinate"
              [value]="(data.paymentPlan.paidAmount / data.paymentPlan.totalAmount) * 100">
            </mat-progress-bar>
            <small class="progress-text">
              {{((data.paymentPlan.paidAmount / data.paymentPlan.totalAmount) * 100) | number:'1.0-0'}}% Paid
            </small>
          </div>
        </div>
 
        <!-- Payment Form -->
        <form [formGroup]="paymentForm">
          <div class="row">
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Payment Amount</mat-label>
                <input matInput type="number" step="0.01" formControlName="amount"
                       [max]="data.paymentPlan.remainingAmount">
                <span matPrefix>$</span>
                <mat-error *ngIf="paymentForm.get('amount')?.hasError('required')">
                  Amount is required
                </mat-error>
                <mat-error *ngIf="paymentForm.get('amount')?.hasError('max')">
                  Amount cannot exceed remaining balance
                </mat-error>
              </mat-form-field>
            </div>
            <div class="col-md-6">
              <mat-form-field appearance="outline" class="w-100">
                <mat-label>Payment Method</mat-label>
                <mat-select formControlName="paymentMethod">
                  <mat-option value="credit_card">Credit Card</mat-option>
                  <mat-option value="bank_transfer">Bank Transfer</mat-option>
                  <mat-option value="cash">Cash</mat-option>
                  <mat-option value="check">Check</mat-option>
                </mat-select>
                <mat-error *ngIf="paymentForm.get('paymentMethod')?.hasError('required')">
                  Payment method is required
                </mat-error>
              </mat-form-field>
            </div>
          </div>
 
          <!-- Payment Method Details -->
          <div *ngIf="paymentForm.get('paymentMethod')?.value === 'credit_card'" class="payment-details">
            <h4>Credit Card Details</h4>
            <div class="row">
              <div class="col-md-8">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Card Number</mat-label>
                  <input matInput placeholder="1234 5678 9012 3456" maxlength="19">
                </mat-form-field>
              </div>
              <div class="col-md-4">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>CVV</mat-label>
                  <input matInput placeholder="123" maxlength="4">
                </mat-form-field>
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Expiry Month</mat-label>
                  <mat-select>
                    <mat-option *ngFor="let month of months" [value]="month.value">
                      {{month.name}}
                    </mat-option>
                  </mat-select>
                </mat-form-field>
              </div>
              <div class="col-md-6">
                <mat-form-field appearance="outline" class="w-100">
                  <mat-label>Expiry Year</mat-label>
                  <mat-select>
                    <mat-option *ngFor="let year of years" [value]="year">
                      {{year}}
                    </mat-option>
                  </mat-select>
                </mat-form-field>
              </div>
            </div>
          </div>
 
          <div *ngIf="paymentForm.get('paymentMethod')?.value === 'bank_transfer'" class="payment-details">
            <h4>Bank Transfer Details</h4>
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Reference Number</mat-label>
              <input matInput placeholder="Enter transfer reference">
            </mat-form-field>
          </div>
 
          <div *ngIf="paymentForm.get('paymentMethod')?.value === 'check'" class="payment-details">
            <h4>Check Details</h4>
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Check Number</mat-label>
              <input matInput placeholder="Enter check number">
            </mat-form-field>
          </div>
        </form>
 
        <!-- Quick Amount Buttons -->
        <div class="quick-amounts mt-3">
          <h4>Quick Amounts</h4>
          <div class="amount-buttons">
            <button mat-stroked-button
                    (click)="setAmount(data.paymentPlan.minimumPayment)"
                    [disabled]="data.paymentPlan.minimumPayment > data.paymentPlan.remainingAmount">
              Minimum (\${{data.paymentPlan.minimumPayment | number:'1.2-2'}})
            </button>
            <button mat-stroked-button
                    (click)="setAmount(data.paymentPlan.remainingAmount / 2)"
                    [disabled]="data.paymentPlan.remainingAmount < 2">
              Half (\${{(data.paymentPlan.remainingAmount / 2) | number:'1.2-2'}})
            </button>
            <button mat-stroked-button
                    (click)="setAmount(data.paymentPlan.remainingAmount)">
              Full (\${{data.paymentPlan.remainingAmount | number:'1.2-2'}})
            </button>
          </div>
        </div>
      </mat-dialog-content>
 
      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button mat-raised-button color="primary"
                (click)="onPayment()"
                [disabled]="paymentForm.invalid || isProcessing">
          <span *ngIf="isProcessing" class="spinner-border spinner-border-sm me-2"></span>
          {{isProcessing ? 'Processing...' : 'Process Payment'}}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .payment-dialog {
      min-width: 500px;
    }
 
    .payment-summary {
      background: #f8f9fa;
      padding: 16px;
      border-radius: 8px;
      border-left: 4px solid var(--primary-color);
    }
 
    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
    }
 
    .payment-progress {
      margin-top: 12px;
    }
 
    .progress-text {
      display: block;
      text-align: center;
      margin-top: 4px;
      color: #666;
    }
 
    .payment-details {
      margin-top: 20px;
      padding: 16px;
      background: #f9f9f9;
      border-radius: 8px;
    }
 
    .payment-details h4 {
      margin: 0 0 16px 0;
      color: #333;
    }
 
    .quick-amounts h4 {
      margin: 0 0 12px 0;
      color: #333;
    }
 
    .amount-buttons {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
 
    .w-100 {
      width: 100%;
    }
 
    .text-primary {
      color: var(--primary-color) !important;
    }
  `]
})
export class PaymentDialogComponent {
  paymentForm: FormGroup;
  isProcessing = false;
  months = [
    { value: '01', name: 'January' },
    { value: '02', name: 'February' },
    { value: '03', name: 'March' },
    { value: '04', name: 'April' },
    { value: '05', name: 'May' },
    { value: '06', name: 'June' },
    { value: '07', name: 'July' },
    { value: '08', name: 'August' },
    { value: '09', name: 'September' },
    { value: '10', name: 'October' },
    { value: '11', name: 'November' },
    { value: '12', name: 'December' }
  ];
  years: number[] = [];
 
  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<PaymentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.paymentForm = this.fb.group({
      amount: [data.paymentPlan.remainingAmount, [
        Validators.required,
        Validators.min(0.01),
        Validators.max(data.paymentPlan.remainingAmount)
      ]],
      paymentMethod: ['', Validators.required]
    });
 
    // Generate years for next 10 years
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 10; i++) {
      this.years.push(currentYear + i);
    }
  }
 
  setAmount(amount: number): void {
    this.paymentForm.patchValue({ amount: Math.min(amount, this.data.paymentPlan.remainingAmount) });
  }
 
  onPayment(): void {
    if (this.paymentForm.valid) {
      this.isProcessing = true;
      const paymentData = {
        orderId: this.data.order.id,
        amount: this.paymentForm.get('amount')?.value,
        paymentMethod: this.paymentForm.get('paymentMethod')?.value
      };
     
      setTimeout(() => {
        this.dialogRef.close(paymentData);
      }, 2000); // Simulate processing time
    }
  }
 
  onCancel(): void {
    this.dialogRef.close();
  }
}
 