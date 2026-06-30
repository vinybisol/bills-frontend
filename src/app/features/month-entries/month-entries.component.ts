import { Component, computed, inject, signal } from '@angular/core';
import { EntriesService, type BillEntry, type IncomeEntry, type MonthEntries, type MonthTotals } from '../../core/api/entries.service';
import { ProjectionService, type ProjectionResult } from '../../core/api/projection.service';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

@Component({
  selector: 'app-month-entries',
  standalone: true,
  imports: [],
  templateUrl: './month-entries.component.html',
  styleUrl: './month-entries.component.scss',
})
export class MonthEntriesComponent {
  private readonly service = inject(EntriesService);
  private readonly projectionService = inject(ProjectionService);

  private readonly today = new Date();

  // --- Period navigation ---

  readonly year = signal(this.today.getFullYear());
  readonly month = signal(this.today.getMonth() + 1);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly entries = signal<MonthEntries | null>(null);

  readonly periodLabel = computed(
    () => `${MONTH_NAMES[this.month() - 1]} ${this.year()}`,
  );

  readonly bills = computed<BillEntry[]>(() => this.entries()?.bills ?? []);
  readonly incomes = computed<IncomeEntry[]>(() => this.entries()?.incomes ?? []);
  readonly totals = computed<MonthTotals | null>(() => this.entries()?.totals ?? null);

  readonly isEmpty = computed(
    () => !this.loading() && !this.error() && this.bills().length === 0 && this.incomes().length === 0,
  );

  readonly isSaldoRealNegative = computed(() => (this.totals()?.saldoReal ?? 0) < 0);
  readonly isSaldoPrevistoNegative = computed(() => (this.totals()?.saldoPrevisto ?? 0) < 0);

  readonly periodKind = computed<'past' | 'present' | 'future'>(() => {
    const y = this.year();
    const m = this.month();
    const cy = this.today.getFullYear();
    const cm = this.today.getMonth() + 1;
    if (y < cy || (y === cy && m < cm)) return 'past';
    if (y === cy && m === cm) return 'present';
    return 'future';
  });

  // --- Generate year dialog ---

  readonly currentYear = this.today.getFullYear();
  readonly nextYear = this.currentYear + 1;

  readonly showGenerateDialog = signal(false);
  readonly generateTargetYear = signal(this.currentYear);
  readonly generating = signal(false);
  readonly generateError = signal<string | null>(null);
  readonly generateResult = signal<ProjectionResult | null>(null);

  constructor() {
    this.load();
  }

  // --- Period navigation methods ---

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.getEntries(this.year(), this.month()).subscribe({
      next: (data) => {
        this.entries.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Falha ao carregar os lançamentos.');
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

  // --- Generate year methods ---

  openGenerateDialog(): void {
    this.generateTargetYear.set(this.currentYear);
    this.generateError.set(null);
    this.generateResult.set(null);
    this.showGenerateDialog.set(true);
  }

  closeGenerateDialog(): void {
    if (this.generating()) return;
    this.showGenerateDialog.set(false);
    this.generateError.set(null);
  }

  confirmGenerate(): void {
    if (this.generating()) return;
    this.generating.set(true);
    this.generateError.set(null);

    this.projectionService.generateYear(this.generateTargetYear()).subscribe({
      next: (result) => {
        this.generateResult.set(result);
        this.generating.set(false);
        this.load();
      },
      error: () => {
        this.generateError.set('Falha ao gerar os lançamentos. Tente novamente.');
        this.generating.set(false);
      },
    });
  }

  // --- Formatting helpers ---

  formatAmount(value: number | null): string {
    if (value === null) return '—';
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  formatSplit(ratio: number): string {
    if (ratio >= 1) return '';
    if (ratio <= 0) return 'Passa por mim';
    if (ratio === 0.5) return 'Dividida';
    return `${Math.round(ratio * 100)}% minha`;
  }
}
