import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SharedReceivablesService } from './shared-receivables-service';
import type { SharedReceivablesMonth } from './shared-receivables-service';

describe('SharedReceivablesService', () => {
  let service: SharedReceivablesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SharedReceivablesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('GETs shared receivables by token and returns the response', () => {
    const token = `${'a'.repeat(48)}.signature`;
    const expected: SharedReceivablesMonth = {
      year: 2026,
      month: 10,
      byPerson: [],
      totalPendenteGeral: 0,
    };
    let result: SharedReceivablesMonth | undefined;

    service.getByToken(token).subscribe((response) => (result = response));

    const request = httpMock.expectOne((req) =>
      req.urlWithParams.endsWith(`/bills/shared?token=${token}`),
    );
    expect(request.request.method).toBe('GET');
    request.flush(expected);

    expect(result).toEqual(expected);
  });
});
