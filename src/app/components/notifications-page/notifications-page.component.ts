import { Component } from '@angular/core';
import { AlertQueryService, LowStockItemDto,  OrderAlertDto } from '../../services/alert-query.service';
import { CommonModule } from '@angular/common';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-notifications-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications-page.component.html',
  styleUrls: ['./notifications-page.component.css']
})
export class NotificationsPageComponent {


  lowStock: any[] = [];
  newUsers:any = [];
  cancelledOrders: OrderAlertDto[] = [];
  deliveredOrders: OrderAlertDto[] = [];
  newUserList?:number

  loading = false;

  constructor(private alertSvc: AlertQueryService) {}

  ngOnInit(): void {
    this.loading = true;

    this.alertSvc.getLowStock().subscribe({ next: res => this.lowStock = res });

    this.alertSvc.getNewUsers().subscribe({ next: res => {
      this.newUsers = res
      console.log(res);
    },
    complete:()=>{
      this.loading=false;
    }
  });

    // this.alertSvc.getCancelledOrders().subscribe({ next: res => this.cancelledOrders = res });
    // this.alertSvc.getDeliveredOrders().subscribe({
    //   next: res => this.deliveredOrders = res,
    //   complete: () => this.loading = false
    // });
  }
}
