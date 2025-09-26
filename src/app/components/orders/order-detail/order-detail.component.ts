import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { OrderService } from '../../../services/order.service';
import { PaymentService } from '../../../services/payment.service';
import { Order, OrderTracking, Payment, PaymentPlan } from '../../../models/order.model';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
 
 
 
@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatProgressBarModule,
    MatTabsModule,
   
    MatDialogModule,
  ],
  template: `
    <div class="order-detail fade-in" *ngIf="order">
      <div class="page-header mb-4">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <h2 class="page-title">Order Details</h2>
            <p class="text-muted">{{order.orderNumber}} - {{order.supplierName}}</p>
          </div>
          <button mat-button routerLink="/orders" class="back-btn">
            <mat-icon>arrow_back</mat-icon>
            Back to Orders
          </button>
        </div>
      </div>
 
      <div class="row">
        <div class="col-lg-8">
          <mat-tab-group>
            <!-- Order Items -->
            <mat-tab label="Order Items">
              <div class="tab-content">
                <div class="table-responsive">
                  <table mat-table [dataSource]="order.items" class="table">
                    <ng-container matColumnDef="item">
                      <th mat-header-cell *matHeaderCellDef>Item</th>
                      <td mat-cell *matCellDef="let item">{{item.itemName}}</td>
                    </ng-container>
 
                    <ng-container matColumnDef="quantity">
                      <th mat-header-cell *matHeaderCellDef>Quantity</th>
                      <td mat-cell *matCellDef="let item">{{item.quantity}}</td>
                    </ng-container>
 
                    <ng-container matColumnDef="unitPrice">
                      <th mat-header-cell *matHeaderCellDef>Unit Price</th>
                      <td mat-cell *matCellDef="let item">\${{item.unitPrice | number:'1.2-2'}}</td>
                    </ng-container>
 
                    <ng-container matColumnDef="total">
                      <th mat-header-cell *matHeaderCellDef>Total</th>
                      <td mat-cell *matCellDef="let item">\${{item.totalPrice | number:'1.2-2'}}</td>
                    </ng-container>
 
                    <tr mat-header-row *matHeaderRowDef="itemColumns"></tr>
                    <tr mat-row *matRowDef="let row; columns: itemColumns;"></tr>
                  </table>
                </div>
              </div>
            </mat-tab>
 
            <!-- Order Tracking -->
            <mat-tab label="Order Tracking">
              <div class="tab-content">
                <div class="tracking-timeline">
                  <div class="tracking-item" *ngFor="let track of tracking">
                    <div class="tracking-icon">
                      <mat-icon [class]="getTrackingIconClass(track.status)">
                        {{getTrackingIcon(track.status)}}
                      </mat-icon>
                    </div>
                    <div class="tracking-content">
                      <h6>{{track.description}}</h6>
                      <p class="text-muted">{{track.timestamp | date:'medium'}}</p>
                      <small *ngIf="track.location">Location: {{track.location}}</small>
                      <small>Updated by: {{track.updatedBy}}</small>
                    </div>
                  </div>
                </div>
              </div>
            </mat-tab>
 
            <!-- Payment History -->
            <mat-tab label="Payment History" *ngIf="paymentPlan">
              <div class="tab-content">
                <div class="payment-summary mb-4">
                  <div class="row">
                    <div class="col-md-3">
                      <div class="payment-stat">
                        <h4>\${{paymentPlan.totalAmount | number:'1.2-2'}}</h4>
                        <p>Total Amount</p>
                      </div>
                    </div>
                    <div class="col-md-3">
                      <div class="payment-stat">
                        <h4>\${{paymentPlan.paidAmount | number:'1.2-2'}}</h4>
                        <p>Paid Amount</p>
                      </div>
                    </div>
                    <div class="col-md-3">
                      <div class="payment-stat">
                        <h4>\${{paymentPlan.remainingAmount | number:'1.2-2'}}</h4>
                        <p>Remaining</p>
                      </div>
                    </div>
                    <div class="col-md-3">
                      <div class="payment-stat">
                        <mat-progress-bar
                          mode="determinate"
                          [value]="(paymentPlan.paidAmount / paymentPlan.totalAmount) * 100">
                        </mat-progress-bar>
                        <p>{{((paymentPlan.paidAmount / paymentPlan.totalAmount) * 100) | number:'1.0-0'}}% Paid</p>
                      </div>
                    </div>
                  </div>
                </div>
 
                <div class="table-responsive">
                  <table mat-table [dataSource]="paymentPlan.paymentHistory" class="table">
                    <ng-container matColumnDef="date">
                      <th mat-header-cell *matHeaderCellDef>Date</th>
                      <td mat-cell *matCellDef="let payment">{{payment.paymentDate | date:'medium'}}</td>
                    </ng-container>
 
                    <ng-container matColumnDef="amount">
                      <th mat-header-cell *matHeaderCellDef>Amount</th>
                      <td mat-cell *matCellDef="let payment">\${{payment.amount | number:'1.2-2'}}</td>
                    </ng-container>
 
                    <ng-container matColumnDef="method">
                      <th mat-header-cell *matHeaderCellDef>Method</th>
                      <td mat-cell *matCellDef="let payment">{{payment.paymentMethod | titlecase}}</td>
                    </ng-container>
 
                    <ng-container matColumnDef="status">
                      <th mat-header-cell *matHeaderCellDef>Status</th>
                      <td mat-cell *matCellDef="let payment">
                        <span class="status-badge status-{{payment.paymentStatus}}">
                          {{payment.paymentStatus | titlecase}}
                        </span>
                      </td>
                    </ng-container>
 
                    <ng-container matColumnDef="transaction">
                      <th mat-header-cell *matHeaderCellDef>Transaction ID</th>
                      <td mat-cell *matCellDef="let payment">{{payment.transactionId}}</td>
                    </ng-container>
 
                    <tr mat-header-row *matHeaderRowDef="paymentColumns"></tr>
                    <tr mat-row *matRowDef="let row; columns: paymentColumns;"></tr>
                  </table>
                </div>
              </div>
            </mat-tab>
          </mat-tab-group>
        </div>
 
        <div class="col-lg-4">
          <!-- Order Summary -->
          <div class="card mb-4">
            <div class="card-header">
              <h5 class="card-title mb-0">Order Summary</h5>
            </div>
            <div class="card-body">
              <div class="summary-item">
                <label>Order Number:</label>
                <strong>{{order.orderNumber}}</strong>
              </div>
              <div class="summary-item">
                <label>Order Type:</label>
                <span>{{getOrderTypeDisplayName(order.orderType.toString())}}</span>
              </div>
              <div class="summary-item">
                <label>Status:</label>
                <span class="status-badge status-{{order.status.replace('_', '-')}}">
                  {{getStatusDisplayName(order.status)}}
                </span>
              </div>
              <div class="summary-item">
                <label>Total Amount:</label>
                <strong class="text-primary">\${{order.totalAmount | number:'1.2-2'}}</strong>
              </div>
              <div class="summary-item">
                <label>Order Date:</label>
                <span>{{order.orderDate | date:'mediumDate'}}</span>
              </div>
              <div class="summary-item">
                <label>Expected Delivery:</label>
                <span>{{order.expectedDeliveryDate | date:'mediumDate'}}</span>
              </div>
              <div class="summary-item" *ngIf="order.actualDeliveryDate">
                <label>Actual Delivery:</label>
                <span>{{order.actualDeliveryDate | date:'mediumDate'}}</span>
              </div>
            </div>
          </div>
 
          <!-- Partner Information -->
          <div class="card">
            <div class="card-header">
              <h5 class="card-title mb-0">{{getPartnerLabel(order.orderType.toString())}} Information</h5>
            </div>
            <div class="card-body">
              <h6>{{order.supplierName}}</h6>
              <p class="text-muted" *ngIf="order.notes">{{order.notes}}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-title {
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
    }
 
    .back-btn {
      gap: 8px;
    }
 
    .tab-content {
      padding: 24px;
    }
 
    .tracking-timeline {
      position: relative;
      padding-left: 40px;
    }
 
    .tracking-timeline::before {
      content: '';
      position: absolute;
      left: 20px;
      top: 0;
      bottom: 0;
      width: 2px;
      background: #e0e0e0;
    }
 
    .tracking-item {
      position: relative;
      margin-bottom: 24px;
    }
 
    .tracking-icon {
      position: absolute;
      left: -28px;
      top: 0;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: white;
      border: 2px solid #e0e0e0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
 
    .tracking-icon.completed {
      border-color: #4caf50;
      background: #4caf50;
      color: white;
    }
 
    .tracking-icon.in-progress {
      border-color: #2196f3;
      background: #2196f3;
      color: white;
    }
 
    .tracking-content h6 {
      margin: 0 0 4px 0;
      color: #333;
    }
 
    .tracking-content p {
      margin: 0 0 4px 0;
    }
 
    .tracking-content small {
      display: block;
      color: #666;
      font-size: 12px;
    }
 
    .payment-summary {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
    }
 
    .payment-stat {
      text-align: center;
    }
 
    .payment-stat h4 {
      margin: 0 0 4px 0;
      color: #333;
      font-weight: 600;
    }
 
    .payment-stat p {
      margin: 0;
      color: #666;
      font-size: 14px;
    }
 
    .summary-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
    }
 
    .summary-item:last-child {
      border-bottom: none;
    }
 
    .summary-item label {
      font-weight: 500;
      color: #666;
      margin: 0;
    }
 
    .status-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
 
    .text-primary {
      color: var(--primary-color) !important;
    }
 
    .text-muted {
      color: #6c757d !important;
    }
  `]
})
export class OrderDetailComponent implements OnInit {
  order: Order | null = null;
  tracking: OrderTracking[] = [];
  paymentPlan: PaymentPlan | null = null;
 
  itemColumns = ['item', 'quantity', 'unitPrice', 'total'];
  paymentColumns = ['date', 'amount', 'method', 'status', 'transaction'];
 
  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService,
    private paymentService: PaymentService
  ) {}
 
  ngOnInit(): void {
    const Id = this.route.snapshot.paramMap.get('id');
   const orderId=Number(Id)
    if (orderId) {
      this.loadOrderDetails(orderId);
    }
  }
 
  private loadOrderDetails(orderId: number): void {
    this.orderService.getOrder(orderId).subscribe(order => {
      if (order) {
        this.order = order;
        this.loadTracking(orderId.toString());
        this.loadPaymentPlan(orderId.toString(), order.totalAmount, order.orderType.toString());
      }
    });
  }
 
  private loadTracking(orderId: string): void {
    this.orderService.getOrderTracking(orderId).subscribe(tracking => {
      this.tracking = tracking;
    });
  }
 
  private loadPaymentPlan(orderId: string, totalAmount: number, orderType: string): void {
    this.paymentService.getPaymentPlan(orderId, totalAmount, orderType).subscribe(plan => {
      this.paymentPlan = plan;
    });
  }
 
  getOrderTypeDisplayName(orderType: string): string {
    return orderType === 'customer' ? 'Sales Order' : 'Purchase Order';
  }
 
  getPartnerLabel(orderType: string): string {
    return orderType === 'customer' ? 'Customer' : 'Supplier';
  }
 
  getStatusDisplayName(status: string): string {
    const statusMap: { [key: string]: string } = {
      'pending_payment': 'Pending Payment',
      'partially_paid': 'Partially Paid',
      'confirmed': 'Confirmed',
      'paid': 'Paid',
      'shipped': 'Shipped',
      'delivered': 'Delivered'
    };
    return statusMap[status] || status;
  }
 
  getTrackingIcon(status: string): string {
    const iconMap: { [key: string]: string } = {
      'pending_payment': 'payment',
      'partially_paid': 'payments',
      'confirmed': 'check_circle',
      'paid': 'paid',
      'shipped': 'local_shipping',
      'delivered': 'done_all'
    };
    return iconMap[status] || 'radio_button_unchecked';
  }
 
  getTrackingIconClass(status: string): string {
    const completedStatuses = ['confirmed', 'paid', 'shipped', 'delivered'];
    const inProgressStatuses = ['pending_payment', 'partially_paid'];
   
    if (completedStatuses.includes(status)) return 'completed';
    if (inProgressStatuses.includes(status)) return 'in-progress';
    return '';
  }
}
 