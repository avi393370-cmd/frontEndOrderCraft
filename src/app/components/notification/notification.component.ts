// src/app/components/notification/notification.component.ts
import { Component, ElementRef, HostListener, OnInit } from '@angular/core';
import { AlertQueryService, LowStockItemDto, NewUserAlertDto, OrderAlertDto } from '../../services/alert-query.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-notification',
  imports:[CommonModule],
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.scss'],
  standalone:true
})
export class NotificationComponent implements OnInit {
 lowStock: LowStockItemDto[] = [];
  newUsers: NewUserAlertDto[] = [];
  cancelledOrders: OrderAlertDto[] = [];
  deliveredOrders: OrderAlertDto[] = [];

  loading = false;
  showDropdown = false;

  constructor(private alertSvc: AlertQueryService, private router: Router,private eRef:ElementRef) {}

  ngOnInit(): void {

    this.loadAlerts()
  }

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
    if (this.showDropdown) {
      this.loadAlerts();
    }
  }

  private loadAlerts() {
    this.loading = true;

    this.alertSvc.getLowStock().subscribe({ next: res => {this.lowStock = res.slice(0, 3)
      console.log(this.lowStock)
    } });
    this.alertSvc.getNewUsers().subscribe({ next: res => this.newUsers = res.slice(0, 3) });
    this.alertSvc.getCancelledOrders().subscribe({ next: res => this.cancelledOrders = res.slice(0, 3) });
    this.alertSvc.getDeliveredOrders().subscribe({
      next: res => this.deliveredOrders = res.slice(0, 3),
      complete: () => this.loading = false
    });
  }

    @HostListener('document:click', ['$event'])
  clickOutside(event: Event) {
    if (this.showDropdown && !this.eRef.nativeElement.contains(event.target)) {
      this.showDropdown = false;
    }
  }

  goToAllNotifications() {
    this.showDropdown = false;
    this.router.navigate(['/notifications']);
  }

  get totalAlerts() {
    return this.lowStock.length + this.newUsers.length + this.cancelledOrders.length + this.deliveredOrders.length;
  }
}
