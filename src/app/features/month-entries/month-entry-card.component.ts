import { Component, input, output } from '@angular/core';
import type { BillEntry, IncomeEntry } from '../../core/api/entries.service';
import { formatAmount, formatSplit } from './month-entry-format';

@Component({
  selector: 'app-month-entry-card',
  standalone: true,
  templateUrl: './month-entry-card.component.html',
  styleUrl: './month-entry-card.component.scss',
})
export class MonthEntryCardComponent {
  readonly bill = input<BillEntry | null>(null);
  readonly income = input<IncomeEntry | null>(null);
  readonly selectionMode = input(false);

  readonly selected = output<void>();
  readonly pay = output<void>();
  readonly unpay = output<void>();
  readonly edit = output<void>();
  readonly remove = output<void>();
  readonly recalculate = output<void>();

  readonly formatAmount = formatAmount;
  readonly formatSplit = formatSplit;
}
