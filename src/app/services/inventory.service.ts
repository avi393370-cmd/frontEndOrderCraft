import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, map, tap, catchError, throwError } from 'rxjs';
import { InventoryItem, InventoryAdjustment, InventoryReport, ProductCategory, InventoryStatus } from '../models/inventory.model';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private baseUrl: string = 'http://localhost:7000';
  private http = inject(HttpClient);
  
  // Add the missing BehaviorSubject to track inventory state
  private inventorySubject = new BehaviorSubject<InventoryItem[]>([]);
  public inventoryItems$ = this.inventorySubject.asObservable();

  constructor() {
    // Load initial inventory data
    this.getInventoryItems();
  }

  

  getInventoryItems(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>(`${this.baseUrl}/api/inventory-items`)
      .pipe(
        tap(items => this.inventorySubject.next(items)),
        catchError(error => {
          console.error('Error fetching inventory items:', error);
          return throwError(() => new Error('Failed to fetch inventory items'));
        })
      );
  }

  getInventoryItem(id: number): Observable<InventoryItem> {
    return this.http.get<InventoryItem>(`${this.baseUrl}/api/inventory-items/${id}`)
      .pipe(
        catchError(error => {
          console.error(`Error fetching inventory item ${id}:`, error);
          return throwError(() => new Error('Failed to fetch inventory item'));
        })
      );
  }

  addInventoryItem(item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>): Observable<InventoryItem> {
    return this.http.post<InventoryItem>(`${this.baseUrl}/api/inventory-items`, item)
      .pipe(
        tap(newItem => {
          const currentItems = this.inventorySubject.value;
          this.inventorySubject.next([...currentItems, newItem]);
        }),
        catchError(error => {
          console.error('Error adding inventory item:', error);
          return throwError(() => new Error('Failed to add inventory item'));
        })
      );
  }

  updateInventoryItem(id: number, item: Partial<InventoryItem>): Observable<InventoryItem> {
    // Use PUT or PATCH instead of POST for updates
    return this.http.put<InventoryItem>(`${this.baseUrl}/api/inventory-items/${id}`, item)
      .pipe(
        tap(updatedItem => {
          const currentItems = this.inventorySubject.value;
          const updatedItems = currentItems.map(i => 
            i.id === id ? { ...i, ...updatedItem } : i
          );
          this.inventorySubject.next(updatedItems);
        }),
        catchError(error => {
          console.error(`Error updating inventory item ${id}:`, error);
          return throwError(() => new Error('Failed to update inventory item'));
        })
      );
  }

  deleteInventoryItem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/inventory-items/${id}`)
      .pipe(
        tap(() => {
          const currentItems = this.inventorySubject.value;
          const filteredItems = currentItems.filter(item => item.id !== id);
          this.inventorySubject.next(filteredItems);
        }),
        catchError(error => {
          console.error(`Error deleting inventory item ${id}:`, error);
          return throwError(() => new Error('Failed to delete inventory item'));
        })
      );
  }

  // Add inventory adjustment method
  adjustInventory(adjustment: InventoryAdjustment): Observable<InventoryItem> {
    return this.http.post<InventoryItem>(`${this.baseUrl}/api/inventory-adjustments`, adjustment)
      .pipe(
        tap(updatedItem => {
          const currentItems = this.inventorySubject.value;
          const updatedItems = currentItems.map(item => 
            item.id === updatedItem.id ? updatedItem : item
          );
          this.inventorySubject.next(updatedItems);
        }),
        catchError(error => {
          console.error('Error adjusting inventory:', error);
          return throwError(() => new Error('Failed to adjust inventory'));
        })
      );
  }

  getInventoryReport(): Observable<InventoryReport> {
    return this.inventoryItems$.pipe(
      map(items => {
        if (!items || items.length === 0) {
          throw new Error('No inventory items available for report');
        }

        return {
          totalItems: items.length,
          totalValue: items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0),
          lowStockItems: items.filter(item => item.quantity <= item.minThreshold).length,
          outOfStockItems: items.filter(item => item.quantity === 0).length,
          topMovingItems: this.getTopMovingItems(items),
          categoryBreakdown: this.getCategoryBreakdown(items),
          averageStockValue: this.calculateAverageStockValue(items),
          lastUpdated: new Date()
        };
      }),
      catchError(error => {
        console.error('Error generating inventory report:', error);
        return throwError(() => new Error('Failed to generate inventory report'));
      })
    );
  }

  private getCategoryBreakdown(items: InventoryItem[]): { [key: string]: number } {
    return items.reduce((breakdown, item) => {
      breakdown[item.category] = (breakdown[item.category] || 0) + 1;
      return breakdown;
    }, {} as { [key: string]: number });
  }

  private getTopMovingItems(items: InventoryItem[]): InventoryItem[] {
    // Sort by quantity sold or movement rate (you might need to adjust this logic)
    return items
      .sort((a, b) => (b.quantity || 0) - (a.quantity || 0))
      .slice(0, 5);
  }

  private calculateAverageStockValue(items: InventoryItem[]): number {
    const totalValue = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    return items.length > 0 ? totalValue / items.length : 0;
  }

  // Additional utility methods
  getLowStockItems(): Observable<InventoryItem[]> {
    return this.inventoryItems$.pipe(
      map(items => items.filter(item => item.quantity <= item.minThreshold))
    );
  }

  getOutOfStockItems(): Observable<InventoryItem[]> {
    return this.inventoryItems$.pipe(
      map(items => items.filter(item => item.quantity === 0))
    );
  }

  searchInventory(searchTerm: string): Observable<InventoryItem[]> {
    return this.inventoryItems$.pipe(
      map(items => items.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
      ))
    );
  }


  updateInventoryQuantity(itemId: number, quantityChange: number, reason: string): Observable<InventoryItem> {
    return new Observable(observer => {
      const currentItems = this.inventorySubject.value;
      const index = currentItems.findIndex(i => i.id === itemId);
      
      if (index >= 0) {
        const updatedItem = { 
          ...currentItems[index], 
          quantity: Math.max(0, currentItems[index].quantity + quantityChange),
          lastStockUpdate: new Date(),
          updatedAt: new Date()
        };
        
        // Update status based on new quantity
        if (updatedItem.quantity === 0) {
          updatedItem.status = InventoryStatus.OUT_OF_STOCK;
        } else if (updatedItem.quantity <= updatedItem.minThreshold) {
          updatedItem.status = InventoryStatus.LOW_STOCK;
        } else {
          updatedItem.status = InventoryStatus.IN_STOCK;
        }
        
        currentItems[index] = updatedItem;
        this.inventorySubject.next([...currentItems]);
        observer.next(updatedItem);
      } else {
        observer.error({ message: 'Item not found' });
      }
      observer.complete();
    });
  }
}
