import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { BillHistoryComponent } from './bill-history.component';
import { BillHistoryService, type BillHistory } from '../../core/api/bill-history.service';
import { BillsService, type Bill } from '../../core/api/bills.service';

describe('BillHistoryComponent', () => {
  let serviceMock: { getHistory: ReturnType<typeof vi.fn> };
  let billsMock: { list: ReturnType<typeof vi.fn> };

  const mockBills: Bill[] = [
    { id: '1', name: 'Rodotos', categoryId: '10', kind: 'recurring', defaultAmount: 150, splitRatio: 0.5, personId: '99', active: true },
    { id: '2', name: 'Internet', categoryId: '10', kind: 'recurring', defaultAmount: 100, splitRatio: 1, personId: null, active: true },
  ];

  const mockHistory: BillHistory = {
    billId: '1',
    name: 'Rodotos',
    category: 'Moradia',
    splitRatio: 0.5,
    person: 'Esposa',
    summary: { avgEffective: 151, minEffective: 150, maxEffective: 152, totalPaidMyShare: 75 },
    items: [
      { year: 2026, month: 1, plannedAmount: 150, actualAmount: null, effective: 150, myShare: 75, paid: true, paidDate: '2026-01-05', variation: null },
      { year: 2026, month: 2, plannedAmount: 150, actualAmount: 152, effective: 152, myShare: 76, paid: false, paidDate: null, variation: { abs: 2, pct: 1.33 } },
    ],
  };

  function createComponent(queryParams: Record<string, string> = {}) {
    TestBed.configureTestingModule({
      imports: [BillHistoryComponent],
      providers: [
        { provide: BillHistoryService, useValue: serviceMock },
        { provide: BillsService, useValue: billsMock },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(queryParams) } },
        },
      ],
    });
    const fixture = TestBed.createComponent(BillHistoryComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  beforeEach(() => {
    serviceMock = {
      getHistory: vi.fn(() => of(structuredClone(mockHistory))),
    };
    billsMock = {
      list: vi.fn(() => of(structuredClone(mockBills))),
    };
  });

  it('loads bills and defaults to the first bill when no billId query param is given', () => {
    const { component } = createComponent();
    expect(billsMock.list).toHaveBeenCalled();
    expect(component.billId()).toBe('1');
    expect(serviceMock.getHistory).toHaveBeenCalledWith(
      expect.objectContaining({ billId: '1' }),
    );
  });

  it('pre-selects the bill from the billId query param', () => {
    const { component } = createComponent({ billId: '2' });
    expect(component.billId()).toBe('2');
    expect(serviceMock.getHistory).toHaveBeenCalledWith(
      expect.objectContaining({ billId: '2' }),
    );
  });

  it('renders header, summary and items from mock data', () => {
    const { component } = createComponent();
    expect(component.history()?.name).toBe('Rodotos');
    expect(component.summary()).toEqual(mockHistory.summary);
    expect(component.items().length).toBe(2);
  });

  it('changing bill triggers a reload with the new billId', () => {
    const { component } = createComponent();
    const select = document.createElement('select');
    const option = document.createElement('option');
    option.value = '2';
    select.appendChild(option);
    select.value = '2';

    component.onBillChange({ target: select } as unknown as Event);

    expect(component.billId()).toBe('2');
    expect(serviceMock.getHistory).toHaveBeenCalledWith(expect.objectContaining({ billId: '2' }));
  });

  it('changing the period triggers a reload with the new bound', () => {
    const { component } = createComponent();
    const input = document.createElement('input');
    input.value = '2025';

    component.onFromYearChange({ target: input } as unknown as Event);

    expect(component.fromYear()).toBe(2025);
    expect(serviceMock.getHistory).toHaveBeenCalledWith(expect.objectContaining({ fromYear: 2025 }));
  });

  it('clearing a period bound sends undefined, not a filter', () => {
    const { component } = createComponent();
    const input = document.createElement('input');
    input.value = '';

    component.onFromYearChange({ target: input } as unknown as Event);

    expect(component.fromYear()).toBeNull();
    expect(serviceMock.getHistory).toHaveBeenCalledWith(expect.objectContaining({ fromYear: undefined }));
  });

  it('shows loading state while fetching', () => {
    serviceMock.getHistory = vi.fn(() => new (class {
      subscribe() { /* never resolves */ }
    })() as never);
    const { component } = createComponent();
    expect(component.loading()).toBe(true);
  });

  it('shows error state when the history call fails', () => {
    serviceMock.getHistory = vi.fn(() => throwError(() => new Error('boom')));
    const { component } = createComponent();
    expect(component.error()).toBe('Falha ao carregar o histórico da conta.');
  });

  it('shows empty state when there are no items', () => {
    serviceMock.getHistory = vi.fn(() => of({ ...mockHistory, items: [] }));
    const { component } = createComponent();
    expect(component.isEmpty()).toBe(true);
  });

  it('classifies variation direction from the abs sign', () => {
    const { component } = createComponent();
    expect(component.variationDirection({ abs: 2, pct: 1.33 })).toBe('up');
    expect(component.variationDirection({ abs: -2, pct: -1.33 })).toBe('down');
    expect(component.variationDirection({ abs: 0, pct: 0 })).toBe('flat');
  });
});
