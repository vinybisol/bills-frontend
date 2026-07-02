import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EntriesService, type MonthEntries, type BillEntry, type IncomeEntry } from './entries.service';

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
      received: 0,
      incomesPlanned: 5000,
      incomesEffective: 5200,
      incomesReceived: 5200,
      saldoPrevisto: 3500,
      saldoReal: 3700,
      receivablePending: 750,
      receivableReceived: 0,
      paidFull: 0,
      saldoPrevistoOtimista: 3500,
      saldoPrevistoPiorCaso: 2750,
      saldoRealizado: 3700,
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

  it('POST /entries/bill sends correct body and returns BillEntry', () => {
    const mockBillEntry: BillEntry = mockEntries.bills[0];
    let result: BillEntry | undefined;

    service.createBillEntry({ billId: 'b-1', year: 2026, month: 4, plannedAmount: 1200 }).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/entries/bill') && r.method === 'POST');
    expect(req.request.body).toEqual({ billId: 'b-1', year: 2026, month: 4, plannedAmount: 1200 });
    req.flush(mockBillEntry);

    expect(result).toEqual(mockBillEntry);
  });

  it('POST /entries/income sends correct body and returns IncomeEntry', () => {
    const mockIncomeEntry: IncomeEntry = mockEntries.incomes[0];
    let result: IncomeEntry | undefined;

    service.createIncomeEntry({ incomeId: 'i-1', year: 2026, month: 4, plannedAmount: 500 }).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/entries/income') && r.method === 'POST');
    expect(req.request.body).toEqual({ incomeId: 'i-1', year: 2026, month: 4, plannedAmount: 500 });
    req.flush(mockIncomeEntry);

    expect(result).toEqual(mockIncomeEntry);
  });

  it('DELETE /entries/bill/{id} sends DELETE to the correct URL', () => {
    service.deleteBillEntry('be-42').subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/entries/bill/be-42') && r.method === 'DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('DELETE /entries/income/{id} sends DELETE to the correct URL', () => {
    service.deleteIncomeEntry('ie-99').subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/entries/income/ie-99') && r.method === 'DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('POST /entries/bill/{id}/pay sends actualAmount in body', () => {
    service.payBillEntry('be-1', 980).subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/entries/bill/be-1/pay') && r.method === 'POST');
    expect(req.request.body).toEqual({ actualAmount: 980 });
    req.flush(null);
  });

  it('POST /entries/bill/{id}/unpay sends POST to the correct URL', () => {
    service.unpayBillEntry('be-1').subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/entries/bill/be-1/unpay') && r.method === 'POST');
    req.flush(null);
  });

  it('POST /entries/income/{id}/receive sends actualAmount in body', () => {
    service.receiveIncomeEntry('ie-1', 5200).subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/entries/income/ie-1/receive') && r.method === 'POST');
    expect(req.request.body).toEqual({ actualAmount: 5200 });
    req.flush(null);
  });

  it('POST /entries/income/{id}/unreceive sends POST to the correct URL', () => {
    service.unreceiveIncomeEntry('ie-1').subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/entries/income/ie-1/unreceive') && r.method === 'POST');
    req.flush(null);
  });

  it('PATCH /entries/bill/{id} sends PATCH with body and returns BillEntry', () => {
    const mockBillEntry: BillEntry = mockEntries.bills[0];
    let result: BillEntry | undefined;

    service.patchBillEntry('be-1', { plannedAmount: 1600, actualAmount: 1550 }).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/entries/bill/be-1') && r.method === 'PATCH');
    expect(req.request.body).toEqual({ plannedAmount: 1600, actualAmount: 1550 });
    req.flush(mockBillEntry);

    expect(result).toEqual(mockBillEntry);
  });

  it('PATCH /entries/bill/{id} with only plannedAmount sends correct partial body', () => {
    service.patchBillEntry('be-2', { plannedAmount: 900 }).subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/entries/bill/be-2') && r.method === 'PATCH');
    expect(req.request.body).toEqual({ plannedAmount: 900 });
    req.flush({});
  });

  it('PATCH /entries/income/{id} sends PATCH with body and returns IncomeEntry', () => {
    const mockIncomeEntry: IncomeEntry = mockEntries.incomes[0];
    let result: IncomeEntry | undefined;

    service.patchIncomeEntry('ie-1', { plannedAmount: 5500, actualAmount: 5400 }).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/entries/income/ie-1') && r.method === 'PATCH');
    expect(req.request.body).toEqual({ plannedAmount: 5500, actualAmount: 5400 });
    req.flush(mockIncomeEntry);

    expect(result).toEqual(mockIncomeEntry);
  });
});
