import { Component, computed, input, output } from '@angular/core';
import { type DashboardYearMonth } from '../../core/api/dashboard.service';

const MONTH_ABBR = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

/** One rendering-ready bar pair (planned vs actual expense) for a month. */
interface MonthBarDatum {
  month: number;
  label: string;
  plannedHeight: number;
  actualHeight: number;
  planned: number;
  actual: number;
}

/**
 * Small SVG-free bar chart comparing planned vs actual expense across all 12 months of a year.
 * Presentational only — receives data via input(), no injected services.
 */
@Component({
  selector: 'app-year-months-chart',
  imports: [],
  templateUrl: './year-months-chart.component.html',
  styleUrl: './year-months-chart.component.scss',
})
export class YearMonthsChartComponent {
  readonly months = input.required<DashboardYearMonth[]>();

  /** Emitted with the month number (1-12) when a bar group is clicked. */
  readonly monthSelected = output<number>();

  private readonly maxValue = computed(() => {
    const values = this.months().flatMap((m) => [m.plannedExpense, m.actualExpense]);
    return Math.max(1, ...values);
  });

  readonly bars = computed<MonthBarDatum[]>(() =>
    this.months().map((m) => ({
      month: m.month,
      label: MONTH_ABBR[m.month - 1],
      planned: m.plannedExpense,
      actual: m.actualExpense,
      plannedHeight: (m.plannedExpense / this.maxValue()) * 100,
      actualHeight: (m.actualExpense / this.maxValue()) * 100,
    })),
  );

  select(month: number): void {
    this.monthSelected.emit(month);
  }
}
