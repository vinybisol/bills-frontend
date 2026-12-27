import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BillsService, type Bill, type BillKind } from '../../core/api/bills.service';
import { CategoriesService, type Category } from '../../core/api/categories.service';
import { PeopleService, type Person } from '../../core/api/people.service';
import { MoneyInputDirective } from '../../shared/money-input.directive';

@Component({
  selector: 'app-bills',
  imports: [ReactiveFormsModule, RouterLink, MoneyInputDirective],
  templateUrl: './bills.component.html',
  styleUrl: './bills.component.scss',
})
export class BillsComponent {
  private readonly service = inject(BillsService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly peopleService = inject(PeopleService);
  private readonly fb = inject(FormBuilder);

  readonly bills = signal<Bill[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly categories = signal<Category[]>([]);
  readonly people = signal<Person[]>([]);
  readonly categoriesError = signal<string | null>(null);
  readonly peopleError = signal<string | null>(null);

  /** Errors from create/edit/deactivate actions (shown above the form). */
  readonly actionError = signal<string | null>(null);
  readonly saving = signal(false);

  /** `null` = creating; otherwise the id of the bill being edited. */
  readonly editingId = signal<string | null>(null);
  /** Id of the bill awaiting deactivate confirmation, if any. */
  readonly confirmingId = signal<string | null>(null);

  /** Mirrors the form's splitRatio value so computed() can react to it. */
  readonly splitRatio = signal<number>(1);
  readonly requiresPerson = computed(() => this.splitRatio() < 1);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    categoryId: ['', [Validators.required]],
    kind: ['recurring' as BillKind, [Validators.required]],
    defaultAmount: [0, [Validators.required, Validators.min(0)]],
    splitRatio: [1, [Validators.required, Validators.min(0), Validators.max(1)]],
    personId: [null as string | null],
  });

  readonly isEmpty = computed(
    () => !this.loading() && !this.error() && this.bills()?.length === 0,
  );

  constructor() {
    this.form.controls.splitRatio.valueChanges.subscribe((v) => {
      const val = v ?? 1;
      this.splitRatio.set(val);
      if (val >= 1) {
        this.form.controls.personId.setValue(null, { emitEvent: false });
      }
    });
    this.load();
    this.loadCategories();
    this.loadPeople();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.list().subscribe({
      next: (bills) => {
        this.bills.set(bills);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Falha ao carregar as contas.');
        this.loading.set(false);
      },
    });
  }

  private loadCategories(): void {
    this.categoriesService.list().subscribe({
      next: (categories) => this.categories.set(categories),
      error: () => this.categoriesError.set('Falha ao carregar as categorias.'),
    });
  }

  private loadPeople(): void {
    this.peopleService.list().subscribe({
      next: (people) => this.people.set(people),
      error: () => this.peopleError.set('Falha ao carregar as pessoas.'),
    });
  }

  startEdit(bill: Bill): void {
    this.editingId.set(bill.id);
    this.actionError.set(null);
    this.splitRatio.set(bill.splitRatio);
    this.form.setValue({
      name: bill.name,
      categoryId: bill.categoryId,
      kind: bill.kind,
      defaultAmount: bill.defaultAmount,
      splitRatio: bill.splitRatio,
      personId: bill.personId,
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.actionError.set(null);
    this.splitRatio.set(1);
    this.form.reset({
      name: '',
      categoryId: '',
      kind: 'recurring',
      defaultAmount: 0,
      splitRatio: 1,
      personId: null,
    });
  }

  /** Sets the split ratio via a shortcut button. */
  setSplitRatio(ratio: number): void {
    this.form.controls.splitRatio.setValue(ratio);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, categoryId, kind, defaultAmount, splitRatio, personId } =
      this.form.getRawValue();

    if (this.requiresPerson() && !personId) {
      this.form.controls.personId.markAsTouched();
      return;
    }

    const id = this.editingId();
    this.actionError.set(null);
    this.saving.set(true);

    const input = {
      name: name.trim(),
      categoryId,
      kind,
      defaultAmount,
      splitRatio,
      personId: this.requiresPerson() ? personId : null,
    };

    const request$ = id ? this.service.update(id, input) : this.service.create(input);

    request$.subscribe({
      next: (saved) => {
        this.upsert(saved);
        this.saving.set(false);
        this.cancelEdit();
      },
      error: () => {
        this.actionError.set('Não foi possível salvar a conta.');
        this.saving.set(false);
      },
    });
  }

  askDeactivate(id: string): void {
    this.confirmingId.set(id);
  }

  cancelDeactivate(): void {
    this.confirmingId.set(null);
  }

  confirmDeactivate(id: string): void {
    this.actionError.set(null);
    this.service.deactivate(id).subscribe({
      next: () => {
        this.bills.update((list) => list.filter((b) => b.id !== id));
        this.confirmingId.set(null);
        if (this.editingId() === id) {
          this.cancelEdit();
        }
      },
      error: () => {
        this.actionError.set('Não foi possível desativar a conta.');
        this.confirmingId.set(null);
      },
    });
  }

  /** Formats a monetary amount as Brazilian currency (e.g. 3.000,00). */
  formatAmount(value: number): string {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /** Returns a human-friendly label for a split ratio. */
  formatSplit(ratio: number): string {
    if (ratio >= 1) return 'Só minha';
    if (ratio <= 0) return 'Passa por mim';
    if (ratio === 0.5) return 'Dividida';
    return `${Math.round(ratio * 100)}%`;
  }

  /** Looks up a category name by id. */
  getCategoryName(categoryId: string): string {
    return this.categories().find((c) => c.id === categoryId)?.name ?? categoryId;
  }

  /** Looks up a person name by id. */
  getPersonName(personId: string | null): string | null {
    if (!personId) return null;
    return this.people().find((p) => p.id === personId)?.name ?? personId;
  }

  /** Inserts a new bill or replaces the edited one in the local list. */
  private upsert(bill: Bill): void {
    this.bills.update((list) => {
      if (!list)
        return [bill];
      const index = list.findIndex((b) => b.id === bill.id);
      if (index === -1) {
        return [...list, bill];
      }
      const next = [...list];
      next[index] = bill;
      return next;
    });
  }
}