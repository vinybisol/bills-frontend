import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { MonthEntriesComponent } from './month-entries.component';
import { EntriesService, type MonthEntries } from '../../core/api/entries.service';

describe('MonthEntriesComponent', () => {
  let serviceMock: { getEntries: ReturnType<typeof vi.fn> };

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
        actualAmount: null,
        splitRatio: 0.5,
        person: 'Ana',
        effectiveAmount: 1500,
        myShare: 750,
        receivable: true,
        paid: false,
        paidDate: null,
        received: false,
        receivedDate: null,
      },
      {
        id: 'be-2',
        billId: 'b-2',
        name: 'Internet',
        category: 'Utilidades',
        plannedAmount: 100,
        actualAmount: 100,
        splitRatio: 1,
        person: null,
        effectiveAmount: 100,
        myShare: 100,
        receivable: false,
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
      billsPlanned: 1600,
      billsEffective: 100,
      myShare: 850,
      receivable: 750,
      incomesPlanned: 5000,
      incomesEffective: 5200,
      saldoPrevisto: 3400,
      saldoReal: 5100,
    },
  };

  const negativeEntries: MonthEntries = {
    ...mockEntries,
    totals: {
      ...mockEntries.totals,
      saldoPrevisto: -500,
      saldoReal: -200,
    },
  };

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [MonthEntriesComponent],
      providers: [
        { provide: EntriesService, useValue: serviceMock },
        provideRouter([]),
      ],
    });
    const fixture = TestBed.createComponent(MonthEntriesComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  beforeEach(() => {
    serviceMock = {
      getEntries: vi.fn(() => of(structuredClone(mockEntries))),
    };
  });

  it('loads entries on init and sets bills and incomes', () => {
    const component = createComponent();
    expect(serviceMock.getEntries).toHaveBeenCalled();
    expect(component.bills().length).toBe(2);
    expect(component.incomes().length).toBe(1);
    expect(component.loading()).toBe(false);
    expect(component.error()).toBeNull();
  });

  it('shows loading state while fetching', () => {
    // getEntries never completes → loading remains true
    serviceMock.getEntries = vi.fn(() => new (class {
      subscribe(obs: { next: unknown; error: unknown }) { /* never calls */ }
    })() as never);
    const component = createComponent();
    expect(component.loading()).toBe(true);
  });

  it('shows error state when service fails', () => {
    serviceMock.getEntries = vi.fn(() => throwError(() => new Error('network error')));
    const component = createComponent();
    expect(component.error()).toBe('Falha ao carregar os lançamentos.');
    expect(component.loading()).toBe(false);
    expect(component.bills().length).toBe(0);
  });

  it('isEmpty is true when both bills and incomes are empty', () => {
    serviceMock.getEntries = vi.fn(() => of({ ...mockEntries, bills: [], incomes: [] }));
    const component = createComponent();
    expect(component.isEmpty()).toBe(true);
  });

  it('isEmpty is false when entries exist', () => {
    const component = createComponent();
    expect(component.isEmpty()).toBe(false);
  });

  it('prevMonth navigates to the previous month and reloads', () => {
    const component = createComponent();
    const initialMonth = component.month();
    component.prevMonth();
    expect(component.month()).toBe(initialMonth === 1 ? 12 : initialMonth - 1);
    expect(serviceMock.getEntries).toHaveBeenCalledTimes(2);
  });

  it('nextMonth navigates to the next month and reloads', () => {
    const component = createComponent();
    const initialMonth = component.month();
    component.nextMonth();
    expect(component.month()).toBe(initialMonth === 12 ? 1 : initialMonth + 1);
    expect(serviceMock.getEntries).toHaveBeenCalledTimes(2);
  });

  it('prevMonth wraps year back when on January', () => {
    const component = createComponent();
    const initialYear = component.year();
    component.month.set(1);
    component.prevMonth();
    expect(component.month()).toBe(12);
    expect(component.year()).toBe(initialYear - 1);
  });

  it('nextMonth wraps year forward when on December', () => {
    const component = createComponent();
    const initialYear = component.year();
    component.month.set(12);
    component.nextMonth();
    expect(component.month()).toBe(1);
    expect(component.year()).toBe(initialYear + 1);
  });

  it('getEntries is called with the correct year and month', () => {
    const component = createComponent();
    component.year.set(2025);
    component.month.set(3);
    component.load();
    expect(serviceMock.getEntries).toHaveBeenCalledWith(2025, 3);
  });

  it('isSaldoRealNegative is true when saldoReal is negative', () => {
    serviceMock.getEntries = vi.fn(() => of(structuredClone(negativeEntries)));
    const component = createComponent();
    expect(component.isSaldoRealNegative()).toBe(true);
  });

  it('isSaldoRealNegative is false when saldoReal is positive', () => {
    const component = createComponent();
    expect(component.isSaldoRealNegative()).toBe(false);
  });

  it('isSaldoPrevistoNegative is true when saldoPrevisto is negative', () => {
    serviceMock.getEntries = vi.fn(() => of(structuredClone(negativeEntries)));
    const component = createComponent();
    expect(component.isSaldoPrevistoNegative()).toBe(true);
  });

  it('load() resets error and reloads entries', () => {
    serviceMock.getEntries = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();
    expect(component.error()).not.toBeNull();

    serviceMock.getEntries = vi.fn(() => of(structuredClone(mockEntries)));
    component.load();
    expect(component.error()).toBeNull();
    expect(component.bills().length).toBe(2);
  });

  it('periodLabel shows month name and year', () => {
    const component = createComponent();
    component.year.set(2026);
    component.month.set(7);
    expect(component.periodLabel()).toContain('2026');
    expect(component.periodLabel()).toContain('Julho');
  });
});
