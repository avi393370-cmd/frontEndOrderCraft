import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, HeaderComponent],
  template: `
   <div class="flex min-h-screen">
  <!-- Sidebar -->
  <app-sidebar 
    [isCollapsed]="sidebarCollapsed"
    (sidebarToggle)="onSidebarToggle($event)"
    class="fixed top-0 left-0 h-screen z-50">
  </app-sidebar>

  <!-- Main Content -->
  <div class="flex-1 bg-gray-50 flex flex-col"
       [ngClass]="sidebarCollapsed ? 'ml-16' : 'ml-64'">
    <!-- Header -->
    <app-header 
      [pageTitle]="currentPageTitle"
      [sidebarCollapsed]="sidebarCollapsed"
      (sidebarToggle)="onSidebarToggle()">
    </app-header>

    <!-- Router Content -->
    <main class="flex-1 p-6 overflow-y-auto md:p-4">
      <router-outlet></router-outlet>
    </main>
  </div>
</div>

  `
})
export class MainLayoutComponent {
  sidebarCollapsed = false;
  currentPageTitle = 'Dashboard';

  onSidebarToggle(collapsed?: boolean): void {
    if (collapsed !== undefined) {
      this.sidebarCollapsed = collapsed;
    } else {
      this.sidebarCollapsed = !this.sidebarCollapsed;
    }
  }
}
