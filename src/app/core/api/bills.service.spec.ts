import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { BillsService, type Bill, type RecalculateResult } from './bills.service';

describe('BillsService', () => {
  let service: BillsService;
  let httpMock: HttpTestingController;

  const bill: Bill = {
    id: '1',
    name: 'Aluguel',
    categoryId: 'cat-1',
    kind: 'recurring',
    defaultAmount: 1500,
    splitRatio: 0.5,
    personId: 'per-1',
    active: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BillsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('GET /bills returns the list', () => {
    const expected: Bill[] = [bill];
    let result: Bill[] | undefined;

    service.list().subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/bills'));
    expect(req.request.method).toBe('GET');
    req.flush(expected);

    expect(result).toEqual(expected);
  });

  it('POST /bills sends all fields and returns the created bill', () => {
    const created: Bill = { ...bill, id: '2' };
    let result: Bill | undefined;

    service
      .create({
        name: 'Aluguel',
        categoryId: 'cat-1',
        kind: 'recurring',
        defaultAmount: 1500,
        splitRatio: 0.5,
        personId: 'per-1',
      })
      .subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/bills'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      name: 'Aluguel',
      categoryId: 'cat-1',
      kind: 'recurring',
      defaultAmount: 1500,
      splitRatio: 0.5,
      personId: 'per-1',
    });
    req.flush(created);

    expect(result).toEqual(created);
  });

  it('PUT /bills/:id updates the bill', () => {
    const updated: Bill = { ...bill, name: 'Aluguel Atualizado' };
    let result: Bill | undefined;

    service
      .update('1', {
        name: 'Aluguel Atualizado',
        categoryId: 'cat-1',
        kind: 'recurring',
        defaultAmount: 1500,
        splitRatio: 0.5,
        personId: 'per-1',
      })
      .subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/bills/1'));
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({
      name: 'Aluguel Atualizado',
      categoryId: 'cat-1',
      kind: 'recurring',
      defaultAmount: 1500,
      splitRatio: 0.5,
      personId: 'per-1',
    });
    req.flush(updated);

    expect(result).toEqual(updated);
  });

  it('DELETE /bills/:id soft-deletes the bill', () => {
    let completed = false;

    service.deactivate('1').subscribe(() => (completed = true));

    const req = httpMock.expectOne((r) => r.url.endsWith('/bills/1'));
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(completed).toBe(true);
  });

  it('POST /bills/{id}/recalculate sends correct body and returns RecalculateResult', () => {
    const mockResult: RecalculateResult = {
      billId: 7,
      updatedEntries: 6,
      skippedPaid: 0,
      newDefaultAmount: 175,
    };
    let result: RecalculateResult | undefined;

    service.recalculate('7', 2026, 7, 175).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/bills/7/recalculate') && r.method === 'POST');
    expect(req.request.body).toEqual({ fromYear: 2026, fromMonth: 7, newAmount: 175 });
    req.flush(mockResult);

    expect(result).toEqual(mockResult);
  });
});
