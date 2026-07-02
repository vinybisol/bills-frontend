import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DashboardService, type DashboardMonth, type DashboardYear } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;

  const monthResponse: DashboardMonth = {
    year: 2026,
    month: 7,
    summary: {
      plannedExpense: 1000,
      actualExpense: 800,
      plannedIncome: 5000,
      actualIncome: 5200,
      saldoPrevisto: 4000,
      saldoReal: 4400,
      billsPaid: 3,
      billsTotal: 5,
      incomesReceived: 1,
      incomesTotal: 1,
      receivablePending: 300,
      receivableReceived: 100,
      paidFull: 800,
      saldoPrevistoOtimista: 4000,
      saldoPrevistoPiorCaso: 3700,
      saldoRealizado: 4500,
    },
    byCategory: [
      { categoryId: '1', category: 'Moradia', plannedMyShare: 500, actualMyShare: 480, diff: -20 },
    ],
  };

  const yearResponse: DashboardYear = {
    year: 2026,
    months: Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      plannedExpense: 100 * (i + 1),
      actualExpense: 90 * (i + 1),
      plannedIncome: 500,
      actualIncome: 500,
      saldoPrevisto: 400,
      saldoReal: 410,
    })),
    byCategory: [{ categoryId: '1', category: 'Moradia', plannedMyShare: 6000, actualMyShare: 5800 }],
    totals: {
      plannedExpense: 7800,
      actualExpense: 7020,
      plannedIncome: 6000,
      actualIncome: 6000,
      saldoPrevisto: -1800,
      saldoReal: -1020,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getMonth calls GET /api/v1/dashboard/month with year and month params', () => {
    let result: DashboardMonth | undefined;

    service.getMonth(2026, 7).subscribe((r) => (result = r));

    const req = httpMock.expectOne(
      (r) => r.url.endsWith('/api/v1/dashboard/month') && r.params.get('year') === '2026' && r.params.get('month') === '7',
    );
    expect(req.request.method).toBe('GET');
    req.flush(monthResponse);

    expect(result).toEqual(monthResponse);
  });

  it('getYear calls GET /api/v1/dashboard/year with year param', () => {
    let result: DashboardYear | undefined;

    service.getYear(2026).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/v1/dashboard/year') && r.params.get('year') === '2026');
    expect(req.request.method).toBe('GET');
    req.flush(yearResponse);

    expect(result).toEqual(yearResponse);
  });
});
