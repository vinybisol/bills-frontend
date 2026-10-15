import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';

export interface BalanceCard {
  title: string;
  billEffectiveAmount: number;
  billMyShare: number;
  incomeEffectiveAmount: number;
  result: number,
  myShareResult: number
}

@Component({
  selector: 'app-monthly-balance-card',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './monthly-balance-card.html',
  styleUrls: ['./monthly-balance-card.scss'],
})
export class MonthlyBalanceCard {
  readonly parameters = input.required<BalanceCard>();
}
