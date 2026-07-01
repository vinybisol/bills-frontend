import { Component, computed, input } from '@angular/core';
import { type BillHistoryItem } from '../../core/api/bill-history.service';

const MONTH_ABBR = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

/** One rendering-ready bar pair (planned vs effective) for a history item. */
interface HistoryBarDatum {
  label: string;
  plannedHeight: number;
  effectiveHeight: number;
  planned: number;
  effective: number;
}

/**
 * Small SVG-free bar chart of a bill's planned vs effective amount across its history.
 * Presentational only — receives data via input(), no injected services.
 */
@Component({
  selector: 'app-bill-history-chart',
  imports: [],
  templateUrl: './bill-history-chart.component.html',
  styleUrl: './bill-history-chart.component.scss',
})
export class BillHistoryChartComponent {
  readonly items = input.required<BillHistoryItem[]>();

  private readonly maxValue = computed(() => {
    const values = this.items().flatMap((i) => [i.plannedAmount, i.effective]);
    return Math.max(1, ...values);
  });

  readonly bars = computed<HistoryBarDatum[]>(() =>
    this.items().map((i) => ({
      label: `${MONTH_ABBR[i.month - 1]}/${String(i.year).slice(-2)}`,
      planned: i.plannedAmount,
      effective: i.effective,
      plannedHeight: (i.plannedAmount / this.maxValue()) * 100,
      effectiveHeight: (i.effective / this.maxValue()) * 100,
    })),
  );
}
