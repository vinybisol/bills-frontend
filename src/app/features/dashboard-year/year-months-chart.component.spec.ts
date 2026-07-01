import { TestBed } from '@angular/core/testing';
import { YearMonthsChartComponent } from './year-months-chart.component';
import { type DashboardYearMonth } from '../../core/api/dashboard.service';

function buildMonths(): DashboardYearMonth[] {
  return Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    plannedExpense: i === 0 ? 0 : 100 * (i + 1),
    actualExpense: i === 0 ? 0 : 90 * (i + 1),
    plannedIncome: 500,
    actualIncome: 500,
    saldoPrevisto: 400,
    saldoReal: 410,
  }));
}

describe('YearMonthsChartComponent', () => {
  function createComponent(months: DashboardYearMonth[]) {
    TestBed.configureTestingModule({ imports: [YearMonthsChartComponent] });
    const fixture = TestBed.createComponent(YearMonthsChartComponent);
    fixture.componentRef.setInput('months', months);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  it('renders all 12 month bar groups, including zeroed months', () => {
    const { fixture } = createComponent(buildMonths());
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('.bar-group').length).toBe(12);
  });

  it('emits monthSelected with the clicked month number', () => {
    const { fixture, component } = createComponent(buildMonths());
    let selected: number | undefined;
    component.monthSelected.subscribe((m: number) => (selected = m));

    const el: HTMLElement = fixture.nativeElement;
    const groups = el.querySelectorAll<HTMLButtonElement>('.bar-group');
    groups[4].click();

    expect(selected).toBe(5);
  });

  it('shows empty message when there are no months', () => {
    const { fixture } = createComponent([]);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Sem meses para exibir.');
  });
});
