import { Component, computed, input } from '@angular/core';
import { type DashboardMonthCategory } from '../../core/api/dashboard.service';

/** One rendering-ready bar pair (planned vs actual) for a category. */
interface BarDatum {
  label: string;
  plannedHeight: number;
  actualHeight: number;
  planned: number;
  actual: number;
}

/**
 * Small SVG bar chart comparing planned vs actual (my share) spending per category.
 * Presentational only — receives data via input(), no injected services.
 */
@Component({
  selector: 'app-category-bar-chart',
  imports: [],
  templateUrl: './category-bar-chart.component.html',
  styleUrl: './category-bar-chart.component.scss',
})
export class CategoryBarChartComponent {
  readonly categories = input.required<DashboardMonthCategory[]>();

  private readonly maxValue = computed(() => {
    const values = this.categories().flatMap((c) => [c.plannedMyShare, c.actualMyShare]);
    return Math.max(1, ...values);
  });

  /** Bars scaled to a 0–100 height percentage for the tallest value across all categories. */
  readonly bars = computed<BarDatum[]>(() =>
    this.categories().map((c) => ({
      label: c.category,
      planned: c.plannedMyShare,
      actual: c.actualMyShare,
      plannedHeight: (c.plannedMyShare / this.maxValue()) * 100,
      actualHeight: (c.actualMyShare / this.maxValue()) * 100,
    })),
  );
}
