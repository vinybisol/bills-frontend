import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EntriesService, type MonthEntries } from './entries.service';

describe('EntriesService', () => {
  let service: EntriesService;
  let httpMock: HttpTestingController;

  const mockEntries: MonthEntries = {
    year: 2026,
    month: 7,
    bills: [
      {
        id: 'be-1',
        billId: 'b-1',
        name: 'Aluguel',
        category: 'Moradia',
        plannedAmount: 1500,
        actualAmount: 1500,
        splitRatio: 0.5,
        person: 'Ana',
        effectiveAmount: 1500,
        myShare: 750,
        receivable: true,
        paid: true,
        paidDate: '2026-07-05T00:00:00Z',
        received: false,
        receivedDate: null,
      },
    ],
    incomes: [
      {
        id: 'ie-1',
        incomeId: 'i-1',
        name: 'Salário',
        plannedAmount: 5000,
        actualAmount: 5200,
        effectiveAmount: 5200,
        received: true,
        receivedDate: '2026-07-01T00:00:00Z',
      },
    ],
    totals: {
      billsPlanned: 1500,
      billsEffective: 1500,
      myShare: 750,
      receivable: 750,
      incomesPlanned: 5000,
      incomesEffective: 5200,
      saldoPrevisto: 3500,
      saldoReal: 3700,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(EntriesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('GET /entries builds URL with correct year and month params', () => {
    let result: MonthEntries | undefined;
    service.getEntries(2026, 7).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => {
      return r.url.endsWith('/entries') && r.params.get('year') === '2026' && r.params.get('month') === '7';
    });
    expect(req.request.method).toBe('GET');
    req.flush(mockEntries);

    expect(result).toEqual(mockEntries);
  });

  it('sends different month when month param changes', () => {
    service.getEntries(2026, 1).subscribe();
    const req = httpMock.expectOne((r) => r.url.endsWith('/entries'));
    expect(req.request.params.get('month')).toBe('1');
    req.flush(mockEntries);
  });

  it('sends different year when year param changes', () => {
    service.getEntries(2025, 12).subscribe();
    const req = httpMock.expectOne((r) => r.url.endsWith('/entries'));
    expect(req.request.params.get('year')).toBe('2025');
    expect(req.request.params.get('month')).toBe('12');
    req.flush(mockEntries);
  });
});
