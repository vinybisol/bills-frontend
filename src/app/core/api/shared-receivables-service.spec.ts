import { TestBed } from '@angular/core/testing';
import { SharedReceivablesService } from './shared-receivables-service';

describe('SharedReceivablesService', () => {
  let service: SharedReceivablesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SharedReceivablesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
