import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import {
  ReceivablesService,
  type ReceivablesMonth,
  type MarkBatchResult,
  type ReceivablesHistory,
} from './receivables.service';

describe('ReceivablesService', () => {
  let service: ReceivablesService;
  let httpMock: HttpTestingController;

  const monthResponse: ReceivablesMonth = {
    year: 2026,
    month: 7,
    byPerson: [
      {
        personId: '1',
        name: 'Esposa',
        totalDevido: 644.61,
        jaRecebido: 0,
        pendente: 644.61,
        items: [{ entryId: '12', bill: 'Aluguel', receivable: 644.61, received: false }],
      },
    ],
    totalPendenteGeral: 644.61,
  };

  const historyResponse: ReceivablesHistory = {
    personId: '1',
    name: 'Esposa',
    totals: { totalDevido: 1000, totalRecebido: 400, totalPendente: 600 },
    items: [
      { entryId: '12', bill: 'Aluguel', year: 2026, month: 7, receivable: 644.61, received: false, receivedDate: null },
    ],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReceivablesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getMonth calls GET /api/v1/receivables/month with year and month params', () => {
    let result: ReceivablesMonth | undefined;

    service.getMonth(2026, 7).subscribe((r) => (result = r));

    const req = httpMock.expectOne(
      (r) => r.url.endsWith('/api/v1/receivables/month') && r.params.get('year') === '2026' && r.params.get('month') === '7',
    );
    expect(req.request.method).toBe('GET');
    req.flush(monthResponse);

    expect(result).toEqual(monthResponse);
  });

  it('mark calls POST /api/v1/receivables/{entryId}/mark with an empty body when no date is given', () => {
    service.mark('12').subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/v1/receivables/12/mark'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});
    req.flush(null);
  });

  it('mark sends the receivedDate when given', () => {
    service.mark('12', '2026-07-05').subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/v1/receivables/12/mark'));
    expect(req.request.body).toEqual({ receivedDate: '2026-07-05' });
    req.flush(null);
  });

  it('unmark calls POST /api/v1/receivables/{entryId}/unmark', () => {
    service.unmark('12').subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/v1/receivables/12/unmark'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});
    req.flush(null);
  });

  it('markBatch calls POST /api/v1/receivables/mark-batch with entryIds', () => {
    let result: MarkBatchResult | undefined;

    service.markBatch(['12', '13']).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/v1/receivables/mark-batch'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ entryIds: ['12', '13'] });
    req.flush({ marked: 2 });

    expect(result).toEqual({ marked: 2 });
  });

  it('markBatch includes receivedDate when given', () => {
    service.markBatch(['12'], '2026-07-05').subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/v1/receivables/mark-batch'));
    expect(req.request.body).toEqual({ entryIds: ['12'], receivedDate: '2026-07-05' });
    req.flush({ marked: 1 });
  });

  it('getHistory builds the query with personId, period and status', () => {
    let result: ReceivablesHistory | undefined;

    service
      .getHistory({ personId: '1', fromYear: 2026, fromMonth: 1, toYear: 2026, toMonth: 12, status: 'pending' })
      .subscribe((r) => (result = r));

    const req = httpMock.expectOne(
      (r) =>
        r.url.endsWith('/api/v1/receivables/history') &&
        r.params.get('personId') === '1' &&
        r.params.get('fromYear') === '2026' &&
        r.params.get('fromMonth') === '1' &&
        r.params.get('toYear') === '2026' &&
        r.params.get('toMonth') === '12' &&
        r.params.get('status') === 'pending',
    );
    expect(req.request.method).toBe('GET');
    req.flush(historyResponse);

    expect(result).toEqual(historyResponse);
  });

  it('getHistory omits status param when not given', () => {
    service.getHistory({ personId: '1', fromYear: 2026, fromMonth: 1, toYear: 2026, toMonth: 12 }).subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/v1/receivables/history'));
    expect(req.request.params.has('status')).toBe(false);
    req.flush(historyResponse);
  });
});
