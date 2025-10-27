import { Component } from '@angular/core';
import { AlertQueryService, LowStockItemDto, NewUserAlertDto, OrderAlertDto } from '../../services/alert-query.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notifications-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications-page.component.html',
  styleUrls: ['./notifications-page.component.css']
})
export class NotificationsPageComponent {


  lowStock: LowStockItemDto[] = [];
  newUsers: NewUserAlertDto[] = [];
  cancelledOrders: OrderAlertDto[] = [];
  deliveredOrders: OrderAlertDto[] = [];

  loading = false;

  constructor(private alertSvc: AlertQueryService) {}

  ngOnInit(): void {
    this.loading = true;
    this.alertSvc.getLowStock().subscribe({ next: res => this.lowStock = res });
    this.alertSvc.getNewUsers().subscribe({ next: res => this.newUsers = res });
    this.alertSvc.getCancelledOrders().subscribe({ next: res => this.cancelledOrders = res });
    this.alertSvc.getDeliveredOrders().subscribe({
      next: res => this.deliveredOrders = res,
      complete: () => this.loading = false
    });
  }
}
