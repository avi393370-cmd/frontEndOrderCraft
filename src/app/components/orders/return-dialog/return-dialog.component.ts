import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';
import { ItemCondition } from '../../../models/order.model';
 
@Component({
  selector: 'app-return-dialog',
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
    MatCheckboxModule,
    MatTableModule
  ],
  template: `
    <div class="return-dialog">
      <h2 mat-dialog-title>Process Return</h2>
     
      <mat-dialog-content>
        <!-- Order Summary -->
        <div class="order-summary mb-4">
          <div class="summary-row">
            <span>Order Number:</span>
            <strong>{{data.order.orderNumber}}</strong>
          </div>
          <div class="summary-row">
            <span>Order Date:</span>
            <span>{{data.order.orderDate | date:'mediumDate'}}</span>
          </div>
          <div class="summary-row">
            <span>Total Amount:</span>
            <strong>\${{data.order.totalAmount | number:'1.2-2'}}</strong>
          </div>
        </div>
 
        <form [formGroup]="returnForm">
          <!-- Return Reason -->
          <mat-form-field appearance="outline" class="w-100 mb-3">
            <mat-label>Return Reason</mat-label>
            <mat-select formControlName="returnReason">
              <mat-option value="defective">Defective Product</mat-option>
              <mat-option value="wrong_item">Wrong Item Received</mat-option>
              <mat-option value="damaged">Damaged in Transit</mat-option>
              <mat-option value="not_as_described">Not as Described</mat-option>
              <mat-option value="customer_request">Customer Request</mat-option>
              <mat-option value="other">Other</mat-option>
            </mat-select>
            <mat-error *ngIf="returnForm.get('returnReason')?.hasError('required')">
              Return reason is required
            </mat-error>
          </mat-form-field>
 
          <!-- Additional Notes -->
          <mat-form-field appearance="outline" class="w-100 mb-3">
            <mat-label>Additional Notes</mat-label>
            <textarea matInput formControlName="notes" rows="3"
                      placeholder="Please provide additional details about the return"></textarea>
          </mat-form-field>
 
          <!-- Return Items -->
          <h4>Select Items to Return</h4>
          <div class="return-items">
            <div formArrayName="returnItems">
              <div *ngFor="let itemControl of returnItemsArray.controls; let i = index"
                   [formGroupName]="i" class="return-item">
                <div class="item-header">
                  <mat-checkbox formControlName="selected" (change)="onItemSelectionChange(i)">
                    <strong>{{data.order.items[i].itemName}}</strong>
                  </mat-checkbox>
                  <span class="item-price">\${{data.order.items[i].unitPrice | number:'1.2-2'}} each</span>
                </div>
               
                <div class="item-details" *ngIf="itemControl.get('selected')?.value">
                  <div class="row">
                    <div class="col-md-4">
                      <mat-form-field appearance="outline" class="w-100">
                        <mat-label>Return Quantity</mat-label>
                        <input matInput type="number" formControlName="returnQuantity"
                               [max]="data.order.items[i].quantity" min="1">
                        <mat-hint>Max: {{data.order.items[i].quantity}}</mat-hint>
                        <mat-error *ngIf="itemControl.get('returnQuantity')?.hasError('max')">
                          Cannot exceed ordered quantity
                        </mat-error>
                      </mat-form-field>
                    </div>
                    <div class="col-md-4">
                      <mat-form-field appearance="outline" class="w-100">
                        <mat-label>Item Condition</mat-label>
                        <mat-select formControlName="condition">
                          <mat-option value="new">New/Unused</mat-option>
                          <mat-option value="used">Used</mat-option>
                          <mat-option value="damaged">Damaged</mat-option>
                          <mat-option value="defective">Defective</mat-option>
                        </mat-select>
                      </mat-form-field>
                    </div>
                    <div class="col-md-4">
                      <div class="refund-amount">
                        <label>Refund Amount:</label>
                        <strong>\${{getItemRefundAmount(i) | number:'1.2-2'}}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
 
          <!-- Return Summary -->
          <div class="return-summary mt-4">
            <div class="summary-row">
              <span>Total Items to Return:</span>
              <strong>{{getTotalReturnItems()}}</strong>
            </div>
            <div class="summary-row">
              <span>Total Refund Amount:</span>
              <strong class="text-primary">\${{getTotalRefundAmount() | number:'1.2-2'}}</strong>
            </div>
          </div>
        </form>
      </mat-dialog-content>
 
      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button mat-raised-button color="primary"
                (click)="onReturn()"
                [disabled]="returnForm.invalid || getTotalReturnItems() === 0 || isProcessing">
          <span *ngIf="isProcessing" class="spinner-border spinner-border-sm me-2"></span>
          {{isProcessing ? 'Processing...' : 'Submit Return Request'}}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .return-dialog {
      min-width: 600px;
      max-height: 80vh;
      overflow-y: auto;
    }
 
    .order-summary {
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
 
    .return-items {
      max-height: 400px;
      overflow-y: auto;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 16px;
    }
 
    .return-item {
      border-bottom: 1px solid #f0f0f0;
      padding: 16px 0;
    }
 
    .return-item:last-child {
      border-bottom: none;
    }
 
    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
 
    .item-price {
      color: #666;
      font-size: 14px;
    }
 
    .item-details {
      margin-left: 32px;
      padding: 12px;
      background: #f9f9f9;
      border-radius: 6px;
    }
 
    .refund-amount {
      display: flex;
      flex-direction: column;
      justify-content: center;
      height: 56px;
      padding: 0 12px;
    }
 
    .refund-amount label {
      font-size: 12px;
      color: #666;
      margin-bottom: 4px;
    }
 
    .return-summary {
      background: #e3f2fd;
      padding: 16px;
      border-radius: 8px;
      border-left: 4px solid #2196f3;
    }
 
    .w-100 {
      width: 100%;
    }
 
    .text-primary {
      color: var(--primary-color) !important;
    }
 
    .mb-3 {
      margin-bottom: 16px;
    }
 
    .mt-4 {
      margin-top: 24px;
    }
  `]
})
export class ReturnDialogComponent {
  returnForm: FormGroup;
  isProcessing = false;
 
  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ReturnDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.returnForm = this.fb.group({
      returnReason: ['', Validators.required],
      notes: [''],
      returnItems: this.fb.array([])
    });
 
    this.initializeReturnItems();
  }
 
  get returnItemsArray(): FormArray {
    return this.returnForm.get('returnItems') as FormArray;
  }
 
  private initializeReturnItems(): void {
    this.data.order.items.forEach((item: any) => {
      const itemGroup = this.fb.group({
        selected: [false],
        inventoryItemId: [item.inventoryItemId],
        itemName: [item.itemName],
        returnQuantity: [item.quantity, [Validators.min(1), Validators.max(item.quantity)]],
        unitPrice: [item.unitPrice],
        condition: [ItemCondition.NEW, Validators.required]
      });
 
      this.returnItemsArray.push(itemGroup);
    });
  }
 
  onItemSelectionChange(index: number): void {
    const itemControl = this.returnItemsArray.at(index);
    const isSelected = itemControl.get('selected')?.value;
   
    if (isSelected) {
      itemControl.get('returnQuantity')?.setValidators([
        Validators.required,
        Validators.min(1),
        Validators.max(this.data.order.items[index].quantity)
      ]);
      itemControl.get('condition')?.setValidators([Validators.required]);
    } else {
      itemControl.get('returnQuantity')?.clearValidators();
      itemControl.get('condition')?.clearValidators();
    }
   
    itemControl.get('returnQuantity')?.updateValueAndValidity();
    itemControl.get('condition')?.updateValueAndValidity();
  }
 
  getItemRefundAmount(index: number): number {
    const itemControl = this.returnItemsArray.at(index);
    if (!itemControl.get('selected')?.value) return 0;
   
    const quantity = itemControl.get('returnQuantity')?.value || 0;
    const unitPrice = itemControl.get('unitPrice')?.value || 0;
    return quantity * unitPrice;
  }
 
  getTotalReturnItems(): number {
    return this.returnItemsArray.controls
      .filter(control => control.get('selected')?.value)
      .reduce((total, control) => total + (control.get('returnQuantity')?.value || 0), 0);
  }
 
  getTotalRefundAmount(): number {
    return this.returnItemsArray.controls
      .reduce((total, control, index) => total + this.getItemRefundAmount(index), 0);
  }
 
  onReturn(): void {
    if (this.returnForm.valid && this.getTotalReturnItems() > 0) {
      this.isProcessing = true;
     
      const selectedItems = this.returnItemsArray.controls
        .map((control, index) => ({ control, index }))
        .filter(({ control }) => control.get('selected')?.value)
        .map(({ control, index }) => ({
          id: Math.random().toString(36).substr(2, 9),
          inventoryItemId: control.get('inventoryItemId')?.value,
          itemName: control.get('itemName')?.value,
          returnQuantity: control.get('returnQuantity')?.value,
          unitPrice: control.get('unitPrice')?.value,
          refundAmount: this.getItemRefundAmount(index),
          condition: control.get('condition')?.value
        }));
 
      const returnData = {
        returnReason: this.returnForm.get('returnReason')?.value,
        notes: this.returnForm.get('notes')?.value,
        returnItems: selectedItems,
        totalRefundAmount: this.getTotalRefundAmount()
      };
     
      setTimeout(() => {
        this.dialogRef.close(returnData);
      }, 2000);
    }
  }
 
  onCancel(): void {
    this.dialogRef.close();
  }
}
 