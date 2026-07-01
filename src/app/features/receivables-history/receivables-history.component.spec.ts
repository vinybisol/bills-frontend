import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ReceivablesHistoryComponent } from './receivables-history.component';
import { ReceivablesService, type ReceivablesHistory } from '../../core/api/receivables.service';
import { PeopleService, type Person } from '../../core/api/people.service';

describe('ReceivablesHistoryComponent', () => {
  let serviceMock: { getHistory: ReturnType<typeof vi.fn> };
  let peopleMock: { list: ReturnType<typeof vi.fn> };

  const mockPeople: Person[] = [
    { id: '1', name: 'Esposa', active: true },
    { id: '2', name: 'Filho', active: true },
  ];

  const mockHistory: ReceivablesHistory = {
    personId: '1',
    name: 'Esposa',
    totals: { totalDevido: 1000, totalRecebido: 400, totalPendente: 600 },
    items: [
      { entryId: '12', bill: 'Aluguel', year: 2026, month: 7, receivable: 644.61, received: false, receivedDate: null },
      { entryId: '11', bill: 'Internet', year: 2026, month: 6, receivable: 100, received: true, receivedDate: '2026-06-10' },
    ],
  };

  function createComponent(queryParams: Record<string, string> = {}) {
    TestBed.configureTestingModule({
      imports: [ReceivablesHistoryComponent],
      providers: [
        { provide: ReceivablesService, useValue: serviceMock },
        { provide: PeopleService, useValue: peopleMock },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(queryParams) } },
        },
      ],
    });
    const fixture = TestBed.createComponent(ReceivablesHistoryComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  beforeEach(() => {
    serviceMock = {
      getHistory: vi.fn(() => of(structuredClone(mockHistory))),
    };
    peopleMock = {
      list: vi.fn(() => of(structuredClone(mockPeople))),
    };
  });

  it('loads people and defaults to the first person when no personId query param is given', () => {
    const { component } = createComponent();
    expect(peopleMock.list).toHaveBeenCalled();
    expect(component.personId()).toBe('1');
    expect(serviceMock.getHistory).toHaveBeenCalledWith(
      expect.objectContaining({ personId: '1' }),
    );
  });

  it('pre-selects the person from the personId query param', () => {
    const { component } = createComponent({ personId: '2' });
    expect(component.personId()).toBe('2');
    expect(serviceMock.getHistory).toHaveBeenCalledWith(
      expect.objectContaining({ personId: '2' }),
    );
  });

  it('renders totals and items from mock data', () => {
    const { component } = createComponent();
    expect(component.totals()).toEqual(mockHistory.totals);
    expect(component.items().length).toBe(2);
  });

  it('changing person triggers a reload with the new personId', () => {
    const { component } = createComponent();
    const select = document.createElement('select');
    const option = document.createElement('option');
    option.value = '2';
    select.appendChild(option);
    select.value = '2';

    component.onPersonChange({ target: select } as unknown as Event);

    expect(component.personId()).toBe('2');
    expect(serviceMock.getHistory).toHaveBeenCalledWith(expect.objectContaining({ personId: '2' }));
  });

  it('changing status triggers a reload with the new status', () => {
    const { component } = createComponent();
    const select = document.createElement('select');
    const option = document.createElement('option');
    option.value = 'received';
    select.appendChild(option);
    select.value = 'received';

    component.onStatusChange({ target: select } as unknown as Event);

    expect(component.status()).toBe('received');
    expect(serviceMock.getHistory).toHaveBeenCalledWith(expect.objectContaining({ status: 'received' }));
  });

  it('changing the period triggers a reload with the new range', () => {
    const { component } = createComponent();
    const input = document.createElement('input');
    input.value = '2025';

    component.onFromYearChange({ target: input } as unknown as Event);

    expect(component.fromYear()).toBe(2025);
    expect(serviceMock.getHistory).toHaveBeenCalledWith(expect.objectContaining({ fromYear: 2025 }));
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
    expect(component.error()).toBe('Falha ao carregar o histórico.');
  });

  it('shows empty state when there are no items', () => {
    serviceMock.getHistory = vi.fn(() => of({ ...mockHistory, items: [] }));
    const { component } = createComponent();
    expect(component.isEmpty()).toBe(true);
  });
});
