import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SheduledProductsComponent } from './sheduled-products.component';

describe('SheduledProductsComponent', () => {
  let component: SheduledProductsComponent;
  let fixture: ComponentFixture<SheduledProductsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SheduledProductsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SheduledProductsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
