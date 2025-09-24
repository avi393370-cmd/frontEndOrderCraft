import { TestBed } from '@angular/core/testing';

import { AlertQueryService } from './alert-query.service';

describe('AlertQueryService', () => {
  let service: AlertQueryService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AlertQueryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
