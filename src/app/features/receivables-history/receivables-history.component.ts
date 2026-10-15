import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ReceivablesService, type ReceivablesHistory } from '../../core/api/receivables.service';
import { PeopleService, type Person } from '../../core/api/people.service';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

type StatusFilter = 'all' | 'received' | 'pending';

/** Chronological receivable history for a single person, with period and status filters. */
@Component({
  selector: 'app-receivables-history',
  imports: [],
  templateUrl: './receivables-history.component.html',
  styleUrl: './receivables-history.component.scss',
})
export class ReceivablesHistoryComponent {
  private readonly service = inject(ReceivablesService);
  private readonly peopleService = inject(PeopleService);
  private readonly route = inject(ActivatedRoute);

  private readonly today = new Date();
  private readonly currentYear = this.today.getFullYear();

  readonly people = signal<Person[]>([]);
  readonly personId = signal<string>(this.route.snapshot.queryParamMap.get('personId') ?? '');

  readonly fromYear = signal(this.currentYear);
  readonly fromMonth = signal(1);
  readonly toYear = signal(this.currentYear);
  readonly toMonth = signal(12);
  readonly status = signal<StatusFilter>('all');

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly history = signal<ReceivablesHistory | null>(null);

  readonly totals = computed(() => this.history()?.totals ?? null);
  readonly items = computed(() => this.history()?.items ?? []);
  readonly isEmpty = computed(() => this.items().length === 0);

  readonly monthNames = MONTH_NAMES;

  constructor() {
    this.peopleService.list().subscribe({
      next: (people) => {
        this.people.set(people);
        if (!this.personId() && people.length > 0) {
          this.personId.set(people[0].id);
        }
        if (this.personId()) {
          this.load();
        }
      },
      error: () => {
        this.error.set('Falha ao carregar a lista de pessoas.');
      },
    });
  }

  load(): void {
    const personId = this.personId();
    if (!personId) return;

    this.loading.set(true);
    this.error.set(null);
    this.service
      .getHistory({
        personId,
        fromYear: this.fromYear(),
        fromMonth: this.fromMonth(),
        toYear: this.toYear(),
        toMonth: this.toMonth(),
        status: this.status(),
      })
      .subscribe({
        next: (data) => {
          this.history.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Falha ao carregar o histórico.');
          this.loading.set(false);
        },
      });
  }

  onPersonChange(event: Event): void {
    this.personId.set((event.target as HTMLSelectElement).value);
    this.load();
  }

  onStatusChange(event: Event): void {
    this.status.set((event.target as HTMLSelectElement).value as StatusFilter);
    this.load();
  }

  onFromYearChange(event: Event): void {
    this.fromYear.set(+(event.target as HTMLInputElement).value);
    this.load();
  }

  onFromMonthChange(event: Event): void {
    this.fromMonth.set(+(event.target as HTMLInputElement).value);
    this.load();
  }

  onToYearChange(event: Event): void {
    this.toYear.set(+(event.target as HTMLInputElement).value);
    this.load();
  }

  onToMonthChange(event: Event): void {
    this.toMonth.set(+(event.target as HTMLInputElement).value);
    this.load();
  }

  formatAmount(value: number): string {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
