import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SHARE_TOKEN_HEADER, SharedReceivablesService } from './shared-receivables-service';
import type { ReceivablesMonth } from './receivables.service';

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

  it('GETs shared receivables passing the token in the X-Share-Token header', () => {
    const token = 'eyJhIjoxfQ.0a1b';
    const expected: ReceivablesMonth = { year: 2026, month: 10, byPerson: [], totalPendenteGeral: 0 };
    let result: ReceivablesMonth | undefined;

    service.getByToken(token).subscribe((response) => (result = response));

    const request = httpMock.expectOne((req) => req.url.endsWith('/api/v1/bills/shared'));
    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get(SHARE_TOKEN_HEADER)).toBe(token);
    expect(request.request.params.has('token')).toBe(false);
    request.flush(expected);

    expect(result).toEqual(expected);
  });
});

