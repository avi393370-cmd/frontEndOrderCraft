import { Component } from '@angular/core';
import { ViewRequestedOrdersComponent } from "../view-requested-orders-component/view-requested-orders-component.component";
import { ReturnedOrdersComponent } from "../returned-orders/returned-orders.component";
import { ViewCompletedOrdersComponent } from "../view-completed-orders-component/view-completed-orders-component.component";

@Component({
  selector: 'app-inventory-actions',
  standalone: true,
  imports: [ViewRequestedOrdersComponent, ReturnedOrdersComponent, ViewCompletedOrdersComponent],
  templateUrl: './inventory-actions.component.html',
  styleUrl: './inventory-actions.component.css'
})
export class InventoryActionsComponent {

}
