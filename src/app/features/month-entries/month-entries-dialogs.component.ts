import { Component, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MoneyInputDirective } from '../../shared/money-input.directive';
import type { MonthEntriesComponent } from './month-entries.component';

@Component({
  selector: 'app-month-entries-dialogs',
  standalone: true,
  imports: [FormsModule, MoneyInputDirective],
  templateUrl: './month-entries-dialogs.component.html',
  styleUrl: './month-entries-dialogs.component.scss',
})
export class MonthEntriesDialogsComponent {
  readonly context = input.required<MonthEntriesComponent>();
}
