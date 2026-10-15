import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DashboardService, type DashboardMonth } from '../../core/api/dashboard.service';
import { CategoryBarChartComponent } from './category-bar-chart.component';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

/** Monthly dashboard: summary, per-category breakdown and a simple planned-vs-actual chart. */
@Component({
  selector: 'app-month-dashboard',
  imports: [CategoryBarChartComponent, RouterLink],
  templateUrl: './month-dashboard.component.html',
  styleUrl: './month-dashboard.component.scss',
})
export class MonthDashboardComponent {
  private readonly service = inject(DashboardService);
  private readonly route = inject(ActivatedRoute);

  private readonly today = new Date();

  private readonly initialParams = this.route.snapshot.queryParamMap;

  readonly year = signal(Number(this.initialParams.get('year')) || this.today.getFullYear());
  readonly month = signal(Number(this.initialParams.get('month')) || this.today.getMonth() + 1);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly dashboard = signal<DashboardMonth | null>(null);

  readonly periodLabel = computed(() => `${MONTH_NAMES[this.month() - 1]} ${this.year()}`);

  readonly summary = computed(() => this.dashboard()?.summary ?? null);
  readonly byCategory = computed(() => this.dashboard()?.byCategory ?? []);

  readonly isSaldoOtimistaNegative = computed(() => (this.summary()?.saldoPrevistoOtimista ?? 0) < 0);
  readonly isSaldoPiorCasoNegative = computed(() => (this.summary()?.saldoPrevistoPiorCaso ?? 0) < 0);
  readonly isSaldoRealizadoNegative = computed(() => (this.summary()?.saldoRealizado ?? 0) < 0);

  readonly isEmpty = computed(() => {
    const summary = this.summary();
    if (!summary) return false;
    return summary.billsTotal === 0 && summary.incomesTotal === 0;
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.getMonth(this.year(), this.month()).subscribe({
      next: (data) => {
        this.dashboard.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Falha ao carregar o dashboard do mês.');
        this.loading.set(false);
      },
    });
  }

  prevMonth(): void {
    const m = this.month();
    const y = this.year();
    if (m === 1) {
      this.month.set(12);
      this.year.set(y - 1);
    } else {
      this.month.set(m - 1);
    }
    this.load();
  }

  nextMonth(): void {
    const m = this.month();
    const y = this.year();
    if (m === 12) {
      this.month.set(1);
      this.year.set(y + 1);
    } else {
      this.month.set(m + 1);
    }
    this.load();
  }

  formatAmount(value: number): string {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
