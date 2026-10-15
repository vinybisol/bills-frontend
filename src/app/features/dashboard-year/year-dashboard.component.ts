import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DashboardService, type DashboardYear } from '../../core/api/dashboard.service';
import { YearMonthsChartComponent } from './year-months-chart.component';

/** Yearly dashboard: 12-month chart, category distribution and year totals. */
@Component({
  selector: 'app-year-dashboard',
  imports: [YearMonthsChartComponent, RouterLink],
  templateUrl: './year-dashboard.component.html',
  styleUrl: './year-dashboard.component.scss',
})
export class YearDashboardComponent {
  private readonly service = inject(DashboardService);
  private readonly router = inject(Router);

  private readonly today = new Date();

  readonly year = signal(this.today.getFullYear());

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly dashboard = signal<DashboardYear | null>(null);

  readonly months = computed(() => this.dashboard()?.months ?? []);
  readonly byCategory = computed(() => this.dashboard()?.byCategory ?? []);
  readonly totals = computed(() => this.dashboard()?.totals ?? null);

  readonly isSaldoPrevistoNegative = computed(() => (this.totals()?.saldoPrevisto ?? 0) < 0);
  readonly isSaldoRealNegative = computed(() => (this.totals()?.saldoReal ?? 0) < 0);

  readonly isEmpty = computed(() => this.months().every((m) => m.plannedExpense === 0 && m.actualExpense === 0 && m.plannedIncome === 0 && m.actualIncome === 0));

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.getYear(this.year()).subscribe({
      next: (data) => {
        this.dashboard.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Falha ao carregar o dashboard do ano.');
        this.loading.set(false);
      },
    });
  }

  prevYear(): void {
    this.year.set(this.year() - 1);
    this.load();
  }

  nextYear(): void {
    this.year.set(this.year() + 1);
    this.load();
  }

  /** Navigates to the month dashboard for the clicked month, preserving the current year. */
  goToMonth(month: number): void {
    this.router.navigate(['/dashboard'], { queryParams: { year: this.year(), month } });
  }

  formatAmount(value: number): string {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
