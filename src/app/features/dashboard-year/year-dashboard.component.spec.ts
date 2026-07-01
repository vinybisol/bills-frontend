import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { YearDashboardComponent } from './year-dashboard.component';
import { DashboardService, type DashboardYear } from '../../core/api/dashboard.service';

function buildYear(overrides: Partial<DashboardYear> = {}): DashboardYear {
  return {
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
    byCategory: [
      { categoryId: '1', category: 'Moradia', plannedMyShare: 6000, actualMyShare: 5800 },
    ],
    totals: {
      plannedExpense: 7800,
      actualExpense: 7020,
      plannedIncome: 6000,
      actualIncome: 6000,
      saldoPrevisto: -1800,
      saldoReal: -1020,
    },
    ...overrides,
  };
}

describe('YearDashboardComponent', () => {
  let serviceMock: { getYear: ReturnType<typeof vi.fn> };

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [YearDashboardComponent],
      providers: [{ provide: DashboardService, useValue: serviceMock }, provideRouter([])],
    });
    const fixture = TestBed.createComponent(YearDashboardComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  beforeEach(() => {
    serviceMock = {
      getYear: vi.fn(() => of(structuredClone(buildYear()))),
    };
  });

  it('loads the year dashboard on init', () => {
    const { component } = createComponent();
    expect(serviceMock.getYear).toHaveBeenCalledWith(component.year());
    expect(component.months().length).toBe(12);
    expect(component.byCategory().length).toBe(1);
    expect(component.totals()).toEqual(buildYear().totals);
  });

  it('shows loading state while fetching', () => {
    serviceMock.getYear = vi.fn(() => new (class {
      subscribe() { /* never resolves */ }
    })() as never);
    const { component } = createComponent();
    expect(component.loading()).toBe(true);
  });

  it('shows error state when service fails', () => {
    serviceMock.getYear = vi.fn(() => throwError(() => new Error('boom')));
    const { component } = createComponent();
    expect(component.error()).toBe('Falha ao carregar o dashboard do ano.');
  });

  it('shows empty state when all months are zeroed', () => {
    const zeroedMonths = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      plannedExpense: 0,
      actualExpense: 0,
      plannedIncome: 0,
      actualIncome: 0,
      saldoPrevisto: 0,
      saldoReal: 0,
    }));
    serviceMock.getYear = vi.fn(() => of(buildYear({ months: zeroedMonths })));
    const { component } = createComponent();
    expect(component.isEmpty()).toBe(true);
  });

  it('prevYear navigates back a year and reloads', () => {
    const { component } = createComponent();
    const initialYear = component.year();
    component.prevYear();
    expect(component.year()).toBe(initialYear - 1);
    expect(serviceMock.getYear).toHaveBeenCalledTimes(2);
  });

  it('nextYear navigates forward a year and reloads', () => {
    const { component } = createComponent();
    const initialYear = component.year();
    component.nextYear();
    expect(component.year()).toBe(initialYear + 1);
    expect(serviceMock.getYear).toHaveBeenCalledTimes(2);
  });

  it('goToMonth navigates to /dashboard with year and month query params', () => {
    const { component } = createComponent();
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate');

    component.goToMonth(5);

    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard'], {
      queryParams: { year: component.year(), month: 5 },
    });
  });

  it('renders negative saldo with the negative CSS class', () => {
    const { fixture } = createComponent();
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('.summary-value.negative').length).toBe(2);
  });

  it('renders a link back to the monthly dashboard', () => {
    const { fixture } = createComponent();
    const link: HTMLAnchorElement | null = fixture.nativeElement.querySelector('a[routerLink="/dashboard"]');
    expect(link).not.toBeNull();
  });
});
