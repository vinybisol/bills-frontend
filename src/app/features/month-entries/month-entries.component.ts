import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { EntriesService, type BillEntry, type IncomeEntry, type MonthEntries, type MonthTotals } from '../../core/api/entries.service';
import { ProjectionService, type ProjectionResult } from '../../core/api/projection.service';
import { BillsService, type Bill, type RecalculateResult } from '../../core/api/bills.service';
import { ReceitasService, type Income } from '../../core/api/receitas.service';
import { BalanceCard, MonthlyBalanceCard } from "./monthly-balance-card/monthly-balance-card";
import { MoneyInputDirective } from '../../shared/money-input.directive';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

@Component({
  selector: 'app-month-entries',
  standalone: true,
  imports: [FormsModule, MonthlyBalanceCard, MoneyInputDirective],
  templateUrl: './month-entries.component.html',
  styleUrl: './month-entries.component.scss',
})
export class MonthEntriesComponent {
  private readonly service = inject(EntriesService);
  private readonly projectionService = inject(ProjectionService);
  private readonly billsService = inject(BillsService);
  private readonly receitasService = inject(ReceitasService);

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
  readonly billFilter = signal<'paid' | 'unpaid' | null>(null);
  readonly incomeFilter = signal<'received' | 'unreceived' | null>(null);
  readonly filteredBills = computed(() => {
    const filter = this.billFilter();
    return this.bills().filter((bill) =>
      filter === null || (filter === 'paid' ? bill.paid : !bill.paid),
    );
  });
  readonly filteredIncomes = computed(() => {
    const filter = this.incomeFilter();
    return this.incomes().filter((income) =>
      filter === null || (filter === 'received' ? income.received : !income.received),
    );
  });
  readonly totals = computed<MonthTotals | null>(() => this.entries()?.totals ?? null);

  readonly isEmpty = computed(
    () => !this.loading() && !this.error() && this.bills().length === 0 && this.incomes().length === 0,
  );

  readonly isSaldoOtimistaNegative = computed(() => (this.totals()?.saldoPrevistoOtimista ?? 0) < 0);
  readonly isSaldoPiorCasoNegative = computed(() => (this.totals()?.saldoPrevistoPiorCaso ?? 0) < 0);
  readonly isSaldoRealizadoNegative = computed(() => (this.totals()?.saldoRealizado ?? 0) < 0);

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

  // --- Add one-off entry dialog ---

  readonly showAddAvulsoDialog = signal(false);
  readonly addAvulsoType = signal<'bill' | 'income'>('bill');
  readonly allBills = signal<Bill[]>([]);
  readonly allIncomes = signal<Income[]>([]);
  readonly oneOffBills = computed(() => this.allBills().filter((b) => b.kind === 'one_off'));
  readonly oneOffIncomes = computed(() => this.allIncomes().filter((i) => i.kind === 'one_off'));
  readonly selectedTemplateId = signal<string>('');
  readonly addAvulsoAmount = signal<number | null>(0);
  readonly addAvulsoSubmitting = signal(false);
  readonly addAvulsoError = signal<string | null>(null);

  // --- Pay / receive dialog ---

  readonly payDialogId = signal<string | null>(null);
  readonly payDialogType = signal<'bill' | 'income'>('bill');
  readonly payActualAmount = signal<number | null>(0);
  readonly paying = signal(false);
  readonly payError = signal<string | null>(null);

  // --- Unpay / unreceive confirmation ---

  readonly unpayConfirmId = signal<string | null>(null);
  readonly unpayConfirmType = signal<'bill' | 'income'>('bill');
  readonly unpaying = signal(false);
  readonly unpayError = signal<string | null>(null);

  // --- Edit entry dialog (PATCH planned/actual for unpaid entries) ---

  readonly editEntryId = signal<string | null>(null);
  readonly editEntryType = signal<'bill' | 'income'>('bill');
  readonly editPlannedAmount = signal<number | null>(0);
  readonly editActualAmount = signal<number | null>(null);
  readonly editing = signal(false);
  readonly editError = signal<string | null>(null);

  // --- Recalculate (reajuste) dialog ---

  readonly recalcBillId = signal<string | null>(null);
  readonly recalcBillName = signal<string>('');
  readonly recalcNewAmount = signal<number | null>(0);
  readonly recalcFromYear = signal<number>(0);
  readonly recalcFromMonth = signal<number>(0);
  readonly recalculating = signal(false);
  readonly recalcError = signal<string | null>(null);
  readonly recalcResult = signal<RecalculateResult | null>(null);

  // --- Delete entry confirmation ---

  readonly deleteConfirmId = signal<string | null>(null);
  readonly deleteConfirmType = signal<'bill' | 'income'>('bill');
  readonly deleting = signal(false);
  readonly deleteError = signal<string | null>(null);

  // --- Multi Selection ---
  readonly selectionMode = signal(false);
  selectedBillEntries = signal<Set<BillEntry>>(new Set());
  selectedIncomeEntries = signal<Set<IncomeEntry>>(new Set());

  // Sumarry bils balance  
  readonly summary = computed<BalanceCard>(() => {
    let billSummary = Array.from(this.selectedBillEntries()).reduce<{ effectiveAmount: number, myShare: number }>((valorAnterior, entry, index, array) => {
      return {
        effectiveAmount: valorAnterior.effectiveAmount + entry.effectiveAmount,
        myShare: valorAnterior.myShare + entry.myShare

      }
    },
      {
        effectiveAmount: 0,
        myShare: 0
      }
    );

    let incomeSummary = Array.from(this.selectedIncomeEntries()).reduce((valorAnterior, entry, index, array) => {
      return valorAnterior + entry.effectiveAmount;
    }, 0);

    let result: BalanceCard = {
      title: 'resumo',
      billEffectiveAmount: billSummary.effectiveAmount,
      billMyShare: billSummary.myShare,
      incomeEffectiveAmount: incomeSummary,
      result: incomeSummary - billSummary.effectiveAmount,
      myShareResult: incomeSummary - billSummary.myShare
    };
    return result;
  });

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

  // --- Add one-off entry methods ---

  openAddAvulsoDialog(type: 'bill' | 'income'): void {
    this.addAvulsoType.set(type);
    this.selectedTemplateId.set('');
    this.addAvulsoAmount.set(0);
    this.addAvulsoError.set(null);
    this.showAddAvulsoDialog.set(true);

    if (type === 'bill' && this.allBills().length === 0) {
      this.billsService.list().subscribe({ next: (bills) => this.allBills.set(bills) });
    }
    if (type === 'income' && this.allIncomes().length === 0) {
      this.receitasService.list().subscribe({ next: (incomes) => this.allIncomes.set(incomes) });
    }
  }

  closeAddAvulsoDialog(): void {
    if (this.addAvulsoSubmitting()) return;
    this.showAddAvulsoDialog.set(false);
  }

  handleTemplateSelectChange(event: Event): void {
    this.onTemplateChange((event.target as HTMLSelectElement).value);
  }

  onTemplateChange(id: string): void {
    this.selectedTemplateId.set(id);
    if (this.addAvulsoType() === 'bill') {
      const bill = this.oneOffBills().find((b) => b.id === id);
      this.addAvulsoAmount.set(bill?.defaultAmount ?? 0);
    } else {
      const income = this.oneOffIncomes().find((i) => i.id === id);
      this.addAvulsoAmount.set(income?.defaultAmount ?? 0);
    }
  }

  confirmAddAvulso(): void {
    const id = this.selectedTemplateId();
    if (!id || this.addAvulsoSubmitting()) return;
    const plannedAmount = this.addAvulsoAmount();
    if (plannedAmount === null) {
      this.addAvulsoError.set('Informe um valor.');
      return;
    }

    this.addAvulsoSubmitting.set(true);
    this.addAvulsoError.set(null);

    const year = this.year();
    const month = this.month();

    const obs$: Observable<unknown> =
      this.addAvulsoType() === 'bill'
        ? this.service.createBillEntry({ billId: id, year, month, plannedAmount })
        : this.service.createIncomeEntry({ incomeId: id, year, month, plannedAmount });

    obs$.subscribe({
      next: () => {
        this.addAvulsoSubmitting.set(false);
        this.showAddAvulsoDialog.set(false);
        this.load();
      },
      error: (err: HttpErrorResponse) => {
        this.addAvulsoSubmitting.set(false);
        this.addAvulsoError.set(
          err.status === 409
            ? 'Este avulso já foi lançado neste mês.'
            : 'Falha ao adicionar o lançamento. Tente novamente.',
        );
      },
    });
  }

  // --- Pay / receive methods ---

  requestPay(id: string, type: 'bill' | 'income', plannedAmount: number): void {
    this.payDialogId.set(id);
    this.payDialogType.set(type);
    this.payActualAmount.set(plannedAmount);
    this.payError.set(null);
  }

  cancelPay(): void {
    if (this.paying()) return;
    this.payDialogId.set(null);
  }

  confirmPay(): void {
    const id = this.payDialogId();
    if (!id || this.paying()) return;
    const amount = this.payActualAmount();
    if (amount === null) {
      this.payError.set('Informe um valor.');
      return;
    }

    this.paying.set(true);
    this.payError.set(null);

    const obs$: Observable<unknown> =
      this.payDialogType() === 'bill'
        ? this.service.payBillEntry(id, amount)
        : this.service.receiveIncomeEntry(id, amount);

    obs$.subscribe({
      next: () => {
        this.paying.set(false);
        this.payDialogId.set(null);
        this.load();
      },
      error: () => {
        this.paying.set(false);
        this.payError.set('Falha ao registrar o pagamento. Tente novamente.');
      },
    });
  }

  // --- Unpay / unreceive methods ---

  requestUnpay(id: string, type: 'bill' | 'income'): void {
    this.unpayConfirmId.set(id);
    this.unpayConfirmType.set(type);
    this.unpayError.set(null);
  }

  cancelUnpay(): void {
    if (this.unpaying()) return;
    this.unpayConfirmId.set(null);
  }

  confirmUnpay(): void {
    const id = this.unpayConfirmId();
    if (!id || this.unpaying()) return;

    this.unpaying.set(true);
    this.unpayError.set(null);

    const obs$: Observable<unknown> =
      this.unpayConfirmType() === 'bill'
        ? this.service.unpayBillEntry(id)
        : this.service.unreceiveIncomeEntry(id);

    obs$.subscribe({
      next: () => {
        this.unpaying.set(false);
        this.unpayConfirmId.set(null);
        this.load();
      },
      error: () => {
        this.unpaying.set(false);
        this.unpayError.set('Falha ao desfazer o pagamento. Tente novamente.');
      },
    });
  }

  // --- Edit entry methods ---

  requestEdit(id: string, type: 'bill' | 'income', plannedAmount: number, actualAmount: number | null): void {
    this.editEntryId.set(id);
    this.editEntryType.set(type);
    this.editPlannedAmount.set(plannedAmount);
    this.editActualAmount.set(actualAmount);
    this.editError.set(null);
  }

  cancelEdit(): void {
    if (this.editing()) return;
    this.editEntryId.set(null);
  }

  confirmEdit(): void {
    const id = this.editEntryId();
    if (!id || this.editing()) return;
    const plannedAmount = this.editPlannedAmount();
    if (plannedAmount === null) {
      this.editError.set('Informe um valor previsto.');
      return;
    }

    this.editing.set(true);
    this.editError.set(null);

    const body: { plannedAmount?: number; actualAmount?: number } = {
      plannedAmount,
    };
    const actual = this.editActualAmount();
    if (actual !== null) body.actualAmount = actual;

    const obs$: Observable<unknown> =
      this.editEntryType() === 'bill'
        ? this.service.patchBillEntry(id, body)
        : this.service.patchIncomeEntry(id, body);

    obs$.subscribe({
      next: () => {
        this.editing.set(false);
        this.editEntryId.set(null);
        this.load();
      },
      error: (err: HttpErrorResponse) => {
        this.editing.set(false);
        this.editError.set(
          err.status === 409
            ? 'Lançamento já está pago. Desfaça o pagamento antes de editar.'
            : 'Falha ao salvar as alterações. Tente novamente.',
        );
      },
    });
  }

  // --- Recalculate methods ---

  requestRecalculate(billId: string, billName: string, plannedAmount: number): void {
    this.recalcBillId.set(billId);
    this.recalcBillName.set(billName);
    this.recalcNewAmount.set(plannedAmount);
    this.recalcFromYear.set(this.year());
    this.recalcFromMonth.set(this.month());
    this.recalcResult.set(null);
    this.recalcError.set(null);
  }

  cancelRecalculate(): void {
    if (this.recalculating()) return;
    this.recalcBillId.set(null);
  }

  handleRecalcFromMonthChange(event: Event): void {
    this.recalcFromMonth.set(+(event.target as HTMLInputElement).value);
  }

  handleRecalcFromYearChange(event: Event): void {
    this.recalcFromYear.set(+(event.target as HTMLInputElement).value);
  }

  confirmRecalculate(): void {
    const billId = this.recalcBillId();
    if (!billId || this.recalculating()) return;
    const amount = this.recalcNewAmount();
    if (amount === null) {
      this.recalcError.set('Informe um valor.');
      return;
    }

    this.recalculating.set(true);
    this.recalcError.set(null);
    this.recalcResult.set(null);

    this.billsService.recalculate(billId, this.recalcFromYear(), this.recalcFromMonth(), amount).subscribe({
      next: (result) => {
        this.recalculating.set(false);
        this.recalcResult.set(result);
        this.load();
      },
      error: (err: HttpErrorResponse) => {
        this.recalculating.set(false);
        if (err.status === 400) {
          this.recalcError.set('Dados inválidos. Verifique o mês (1–12) e o valor (≥ 0).');
        } else if (err.status === 404) {
          this.recalcError.set('Conta não encontrada.');
        } else {
          this.recalcError.set('Falha ao aplicar o reajuste. Tente novamente.');
        }
      },
    });
  }

  // --- Delete entry methods ---

  requestDelete(id: string, type: 'bill' | 'income'): void {
    this.deleteConfirmId.set(id);
    this.deleteConfirmType.set(type);
    this.deleteError.set(null);
  }

  cancelDelete(): void {
    if (this.deleting()) return;
    this.deleteConfirmId.set(null);
  }

  confirmDelete(): void {
    const id = this.deleteConfirmId();
    if (!id || this.deleting()) return;

    this.deleting.set(true);
    this.deleteError.set(null);

    const obs$: Observable<unknown> =
      this.deleteConfirmType() === 'bill'
        ? this.service.deleteBillEntry(id)
        : this.service.deleteIncomeEntry(id);

    obs$.subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteConfirmId.set(null);
        this.load();
      },
      error: (err: HttpErrorResponse) => {
        this.deleting.set(false);
        this.deleteError.set(
          err.status === 409
            ? 'Este lançamento já está pago. Desfaça o pagamento antes de remover.'
            : 'Falha ao remover o lançamento. Tente novamente.',
        );
      },
    });
  }

  // --- Multi selection ---
  enterSelectionMode() {
    const isSelectionMode = !this.selectionMode();
    if (isSelectionMode == false) {
      this.selectedBillEntries.set(new Set());
      this.selectedIncomeEntries.set(new Set());
    }
    this.selectionMode.set(isSelectionMode);
  }

  toggleSelectedBill(entry: BillEntry): void {
    const current = new Set(this.selectedBillEntries());
    if (current.has(entry)) {
      current.delete(entry);
    } else {
      current.add(entry);
    }
    this.selectedBillEntries.set(current);
  }

  toggleSelectedIncome(entry: IncomeEntry): void {
    const current = new Set(this.selectedIncomeEntries());
    if (current.has(entry)) {
      current.delete(entry);
    } else {
      current.add(entry);
    }
    this.selectedIncomeEntries.set(current);
  }

  toggleBillFilter(filter: 'paid' | 'unpaid'): void {
    this.billFilter.update((current) => current === filter ? null : filter);
  }

  toggleIncomeFilter(filter: 'received' | 'unreceived'): void {
    this.incomeFilter.update((current) => current === filter ? null : filter);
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
