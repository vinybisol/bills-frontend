import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { MonthDashboardComponent } from './month-dashboard.component';
import { DashboardService, type DashboardMonth } from '../../core/api/dashboard.service';

describe('MonthDashboardComponent', () => {
  let serviceMock: { getMonth: ReturnType<typeof vi.fn> };

  const mockDashboard: DashboardMonth = {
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
      { categoryId: '2', category: 'Lazer', plannedMyShare: 200, actualMyShare: 260, diff: 60 },
    ],
  };

  function createComponent(queryParams: Record<string, string> = {}) {
    TestBed.configureTestingModule({
      imports: [MonthDashboardComponent],
      providers: [
        { provide: DashboardService, useValue: serviceMock },
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(queryParams) } },
        },
      ],
    });
    const fixture = TestBed.createComponent(MonthDashboardComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  beforeEach(() => {
    serviceMock = {
      getMonth: vi.fn(() => of(structuredClone(mockDashboard))),
    };
  });

  it('loads the dashboard on init', () => {
    const { component } = createComponent();
    expect(serviceMock.getMonth).toHaveBeenCalled();
    expect(component.summary()).toEqual(mockDashboard.summary);
    expect(component.byCategory().length).toBe(2);
    expect(component.loading()).toBe(false);
    expect(component.error()).toBeNull();
  });

  it('reads initial year/month from query params', () => {
    const { component } = createComponent({ year: '2025', month: '3' });
    expect(component.year()).toBe(2025);
    expect(component.month()).toBe(3);
    expect(serviceMock.getMonth).toHaveBeenCalledWith(2025, 3);
  });

  it('shows loading state while fetching', () => {
    serviceMock.getMonth = vi.fn(() => new (class {
      subscribe() { /* never resolves */ }
    })() as never);
    const { component } = createComponent();
    expect(component.loading()).toBe(true);
  });

  it('shows error state when service fails', () => {
    serviceMock.getMonth = vi.fn(() => throwError(() => new Error('network error')));
    const { component, fixture } = createComponent();
    expect(component.error()).toBe('Falha ao carregar o dashboard do mês.');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.error')?.textContent).toContain('Falha ao carregar');
  });

  it('shows empty state when billsTotal and incomesTotal are zero', () => {
    serviceMock.getMonth = vi.fn(() =>
      of({
        ...mockDashboard,
        summary: { ...mockDashboard.summary, billsTotal: 0, incomesTotal: 0 },
      }),
    );
    const { component } = createComponent();
    expect(component.isEmpty()).toBe(true);
  });

  it('renders negative otimista/realizado saldos with the negative CSS class', () => {
    serviceMock.getMonth = vi.fn(() =>
      of({
        ...mockDashboard,
        summary: {
          ...mockDashboard.summary,
          saldoPrevistoOtimista: -100,
          saldoPrevistoPiorCaso: -400,
          saldoRealizado: -50,
        },
      }),
    );
    const { fixture } = createComponent();
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const negatives = el.querySelectorAll('.summary-value.negative');
    expect(negatives.length).toBe(2);
  });

  it('marks the worst-case saldo with the alert tone, not the error tone, when negative', () => {
    serviceMock.getMonth = vi.fn(() =>
      of({
        ...mockDashboard,
        summary: {
          ...mockDashboard.summary,
          saldoPrevistoOtimista: -100,
          saldoPrevistoPiorCaso: -400,
          saldoRealizado: -50,
        },
      }),
    );
    const { fixture } = createComponent();
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const alerts = el.querySelectorAll('.summary-value.alert');
    expect(alerts.length).toBe(1);
    expect(el.querySelectorAll('.summary-value.alert.negative').length).toBe(0);
  });

  it('renders the three balances in the dashboard summary', () => {
    const { fixture } = createComponent();
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Saldo previsto (se todos pagarem)');
    expect(text).toContain('R$ 4.000,00');
    expect(text).toContain('Saldo previsto (se ninguém pagar)');
    expect(text).toContain('R$ 3.700,00');
    expect(text).toContain('Saldo realizado (caixa até agora)');
    expect(text).toContain('R$ 4.500,00');
  });

  it('shows the pending receivable gap between the two planned balances', () => {
    const { fixture } = createComponent();
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('R$ 300,00 a receber pendente');
  });

  it('marks overspend categories (diff > 0) with the overspend class', () => {
    const { fixture } = createComponent();
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const overspends = el.querySelectorAll('.amount-diff.overspend');
    expect(overspends.length).toBe(1);
  });

  it('prevMonth navigates back and reloads', () => {
    const { component } = createComponent({ year: '2026', month: '7' });
    component.prevMonth();
    expect(component.month()).toBe(6);
    expect(serviceMock.getMonth).toHaveBeenCalledTimes(2);
  });

  it('nextMonth navigates forward and reloads', () => {
    const { component } = createComponent({ year: '2026', month: '7' });
    component.nextMonth();
    expect(component.month()).toBe(8);
    expect(serviceMock.getMonth).toHaveBeenCalledTimes(2);
  });

  it('prevMonth wraps year back on January', () => {
    const { component } = createComponent({ year: '2026', month: '1' });
    component.prevMonth();
    expect(component.month()).toBe(12);
    expect(component.year()).toBe(2025);
  });

  it('nextMonth wraps year forward on December', () => {
    const { component } = createComponent({ year: '2026', month: '12' });
    component.nextMonth();
    expect(component.month()).toBe(1);
    expect(component.year()).toBe(2027);
  });

  it('renders a link to the yearly dashboard', () => {
    const { fixture } = createComponent();
    const link: HTMLAnchorElement | null = fixture.nativeElement.querySelector('a[routerLink="/dashboard/year"]');
    expect(link).not.toBeNull();
  });
});
