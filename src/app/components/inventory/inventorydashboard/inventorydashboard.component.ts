import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ViewStocksComponent } from '../view-stocks/view-stocks.component';
import { ViewCompletedOrdersComponent } from '../view-completed-orders-component/view-completed-orders-component.component';
import { ViewRequestedOrdersComponent } from '../view-requested-orders-component/view-requested-orders-component.component';
import { InventoryTransactionsComponent } from '../inventory-transactions/inventory-transactions.component';
import { ReturnedOrdersComponent } from '../returned-orders/returned-orders.component';
import { ViewRawMaterialsComponent } from '../view-raw-materials/view-raw-materials.component';



@Component({
  selector: 'app-inventorydashboard',
  standalone: true,
  imports: [
    RouterModule,
    CommonModule,
    ViewStocksComponent,
    ViewCompletedOrdersComponent,
    ViewRequestedOrdersComponent,
    InventoryTransactionsComponent,
    ReturnedOrdersComponent,
    ViewRawMaterialsComponent
  ],
  templateUrl: './inventorydashboard.component.html',
  styleUrl: './inventorydashboard.component.css',
})
export class InventorydashboardComponent implements OnInit {
  selectedTab:
    | 'inventorytransactions'
    | 'requestedorders'
    | 'completedorders'
    | 'returnedorders'
    | 'stocks'
    | 'rawmaterials'
    | 'profile' = 'inventorytransactions';

  constructor(
    // private tabService: TabService,
    private cdr: ChangeDetectorRef,
 
    private router: Router
  ) {}

  ngOnInit(): void {
    // this.tabService.selectedTab$.subscribe((tab) => {
    //   this.selectedTab = tab as any;
    //   this.cdr.detectChanges();
    // });
  }
  Logout(): any {
    
    this.router.navigateByUrl('/');
  }
}
