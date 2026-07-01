import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ReceivablesService,
  type ReceivablesMonth,
  type ReceivablePerson,
} from '../../core/api/receivables.service';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

/** Panel of who owes what for shared bills, with individual and batch "mark received" actions. */
@Component({
  selector: 'app-receivables-month',
  imports: [RouterLink],
  templateUrl: './receivables-month.component.html',
  styleUrl: './receivables-month.component.scss',
})
export class ReceivablesMonthComponent {
  private readonly service = inject(ReceivablesService);

  private readonly today = new Date();

  readonly year = signal(this.today.getFullYear());
  readonly month = signal(this.today.getMonth() + 1);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly data = signal<ReceivablesMonth | null>(null);

  readonly periodLabel = computed(() => `${MONTH_NAMES[this.month() - 1]} ${this.year()}`);
  readonly byPerson = computed<ReceivablePerson[]>(() => this.data()?.byPerson ?? []);
  readonly totalPendenteGeral = computed(() => this.data()?.totalPendenteGeral ?? 0);
  readonly isEmpty = computed(() => this.byPerson().length === 0);

  // --- Individual mark/unmark ---
  readonly togglingEntryId = signal<string | null>(null);
  readonly toggleError = signal<string | null>(null);

  // --- Batch selection mode ---
  readonly selectionModePersonId = signal<string | null>(null);
  readonly selectedEntryIds = signal<Set<string>>(new Set());
  readonly batchConfirming = signal(false);
  readonly batchSubmitting = signal(false);
  readonly batchError = signal<string | null>(null);
  readonly batchFeedback = signal<string | null>(null);

  readonly selectedTotal = computed(() => {
    const ids = this.selectedEntryIds();
    let total = 0;
    for (const person of this.byPerson()) {
      for (const item of person.items) {
        if (ids.has(item.entryId)) total += item.receivable;
      }
    }
    return total;
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.getMonth(this.year(), this.month()).subscribe({
      next: (data) => {
        this.data.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Falha ao carregar o painel de recebíveis.');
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

  // --- Individual mark/unmark ---

  toggleReceived(entryId: string, received: boolean): void {
    if (this.togglingEntryId()) return;
    this.togglingEntryId.set(entryId);
    this.toggleError.set(null);

    const obs$ = received ? this.service.unmark(entryId) : this.service.mark(entryId);
    obs$.subscribe({
      next: () => {
        this.togglingEntryId.set(null);
        this.load();
      },
      error: () => {
        this.togglingEntryId.set(null);
        this.toggleError.set('Falha ao atualizar o recebimento. Tente novamente.');
      },
    });
  }

  // --- Batch selection mode ---

  enterSelectionMode(personId: string): void {
    this.selectionModePersonId.set(personId);
    this.selectedEntryIds.set(new Set());
    this.batchError.set(null);
    this.batchFeedback.set(null);
    this.batchConfirming.set(false);
  }

  exitSelectionMode(): void {
    this.selectionModePersonId.set(null);
    this.selectedEntryIds.set(new Set());
    this.batchConfirming.set(false);
  }

  toggleSelected(entryId: string): void {
    const current = new Set(this.selectedEntryIds());
    if (current.has(entryId)) {
      current.delete(entryId);
    } else {
      current.add(entryId);
    }
    this.selectedEntryIds.set(current);
  }

  requestBatchConfirm(): void {
    if (this.selectedEntryIds().size === 0) return;
    this.batchConfirming.set(true);
  }

  cancelBatchConfirm(): void {
    this.batchConfirming.set(false);
  }

  confirmBatchMark(): void {
    const entryIds = Array.from(this.selectedEntryIds());
    if (entryIds.length === 0 || this.batchSubmitting()) return;

    this.batchSubmitting.set(true);
    this.batchError.set(null);

    this.service.markBatch(entryIds).subscribe({
      next: (result) => {
        this.batchSubmitting.set(false);
        this.batchConfirming.set(false);
        this.batchFeedback.set(`${result.marked} conta(s) marcada(s) como recebidas.`);
        this.exitSelectionMode();
        this.load();
      },
      error: () => {
        this.batchSubmitting.set(false);
        this.batchError.set('Falha ao marcar as contas selecionadas. Tente novamente.');
      },
    });
  }

  formatAmount(value: number): string {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
