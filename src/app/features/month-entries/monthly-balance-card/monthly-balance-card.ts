import { Component, input } from '@angular/core';

export interface BalanceCard {
  title: string;
  value1: number;
  value2: number;
}

@Component({
  selector: 'app-monthly-balance-card',
  standalone: true,
  imports: [],
  templateUrl: './monthly-balance-card.html',
  styleUrls: ['./monthly-balance-card.scss'],
})
export class MonthlyBalanceCard {
  readonly parameters = input.required<BalanceCard>();
}
