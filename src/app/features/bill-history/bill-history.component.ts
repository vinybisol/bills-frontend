import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  BillHistoryService,
  type BillHistory,
  type BillHistoryVariation,
} from '../../core/api/bill-history.service';
import { BillsService, type Bill } from '../../core/api/bills.service';
import { BillHistoryChartComponent } from './bill-history-chart.component';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

/** Direction of a history item's variation vs. the previous item, for visual styling. */
type VariationDirection = 'up' | 'down' | 'flat';

/** A bill's monthly history: evolution over time, with variation and a bill/period selector. */
@Component({
  selector: 'app-bill-history',
  imports: [RouterLink, BillHistoryChartComponent],
  templateUrl: './bill-history.component.html',
  styleUrl: './bill-history.component.scss',
})
export class BillHistoryComponent {
  private readonly service = inject(BillHistoryService);
  private readonly billsService = inject(BillsService);
  private readonly route = inject(ActivatedRoute);

  readonly bills = signal<Bill[]>([]);
  readonly billId = signal<string>(this.route.snapshot.queryParamMap.get('billId') ?? '');

  readonly fromYear = signal<number | null>(null);
  readonly fromMonth = signal<number | null>(null);
  readonly toYear = signal<number | null>(null);
  readonly toMonth = signal<number | null>(null);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly history = signal<BillHistory | null>(null);

  readonly summary = computed(() => this.history()?.summary ?? null);
  readonly items = computed(() => this.history()?.items ?? []);
  readonly isEmpty = computed(() => this.history() !== null && this.items().length === 0);

  readonly monthNames = MONTH_NAMES;

  constructor() {
    this.billsService.list().subscribe({
      next: (bills) => {
        this.bills.set(bills);
        if (!this.billId() && bills.length > 0) {
          this.billId.set(bills[0].id);
        }
        if (this.billId()) {
          this.load();
        }
      },
      error: () => {
        this.error.set('Falha ao carregar a lista de contas.');
      },
    });
  }

  load(): void {
    const billId = this.billId();
    if (!billId) return;

    this.loading.set(true);
    this.error.set(null);
    this.service
      .getHistory({
        billId,
        fromYear: this.fromYear() ?? undefined,
        fromMonth: this.fromMonth() ?? undefined,
        toYear: this.toYear() ?? undefined,
        toMonth: this.toMonth() ?? undefined,
      })
      .subscribe({
        next: (data) => {
          this.history.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Falha ao carregar o histórico da conta.');
          this.loading.set(false);
        },
      });
  }

  onBillChange(event: Event): void {
    this.billId.set((event.target as HTMLSelectElement).value);
    this.load();
  }

  onFromYearChange(event: Event): void {
    this.fromYear.set(this.parseOptionalNumber((event.target as HTMLInputElement).value));
    this.load();
  }

  onFromMonthChange(event: Event): void {
    this.fromMonth.set(this.parseOptionalNumber((event.target as HTMLInputElement).value));
    this.load();
  }

  onToYearChange(event: Event): void {
    this.toYear.set(this.parseOptionalNumber((event.target as HTMLInputElement).value));
    this.load();
  }

  onToMonthChange(event: Event): void {
    this.toMonth.set(this.parseOptionalNumber((event.target as HTMLInputElement).value));
    this.load();
  }

  /** Returns a human-friendly label for a split ratio. */
  formatSplit(ratio: number): string {
    if (ratio >= 1) return 'Só minha';
    if (ratio <= 0) return 'Passa por mim';
    if (ratio === 0.5) return 'Dividida';
    return `${Math.round(ratio * 100)}%`;
  }

  formatAmount(value: number): string {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /** The direction of a variation, used to pick an arrow and a color in the template. */
  variationDirection(variation: BillHistoryVariation): VariationDirection {
    if (variation.abs > 0) return 'up';
    if (variation.abs < 0) return 'down';
    return 'flat';
  }

  private parseOptionalNumber(raw: string): number | null {
    return raw === '' ? null : Number(raw);
  }
}
