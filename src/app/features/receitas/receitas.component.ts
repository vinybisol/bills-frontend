import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ReceitasService, type Income } from '../../core/api/receitas.service';
import { MoneyInputDirective } from '../../shared/money-input.directive';

@Component({
  selector: 'app-receitas',
  imports: [ReactiveFormsModule, RouterLink, MoneyInputDirective],
  templateUrl: './receitas.component.html',
  styleUrl: './receitas.component.scss',
})
export class ReceitasComponent {
  private readonly service = inject(ReceitasService);
  private readonly fb = inject(FormBuilder);

  readonly receitas = signal<Income[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  /** Errors from create/edit/deactivate actions (shown above the form). */
  readonly actionError = signal<string | null>(null);
  readonly saving = signal(false);

  /** `null` = creating; otherwise the id of the receita being edited. */
  readonly editingId = signal<string | null>(null);
  /** Id of the receita awaiting deactivate confirmation, if any. */
  readonly confirmingId = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    kind: ['recurring' as 'recurring' | 'one_off', [Validators.required]],
    defaultAmount: [0, [Validators.required, Validators.min(0)]],
  });

  readonly isEmpty = computed(
    () => !this.loading() && !this.error() && this.receitas()?.length === 0,
  );

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.list().subscribe({
      next: (receitas) => {
        this.receitas.set(receitas);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Falha ao carregar as receitas.');
        this.loading.set(false);
      },
    });
  }

  startEdit(receita: Income): void {
    this.editingId.set(receita.id);
    this.actionError.set(null);
    this.form.setValue({
      name: receita.name,
      kind: receita.kind,
      defaultAmount: receita.defaultAmount,
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.actionError.set(null);
    this.form.reset({ name: '', kind: 'recurring', defaultAmount: 0 });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, kind, defaultAmount } = this.form.getRawValue();
    const id = this.editingId();
    this.actionError.set(null);
    this.saving.set(true);

    const input = { name: name.trim(), kind, defaultAmount };
    const request$ = id ? this.service.update(id, input) : this.service.create(input);

    request$.subscribe({
      next: (saved) => {
        this.upsert(saved);
        this.saving.set(false);
        this.cancelEdit();
      },
      error: () => {
        this.actionError.set('Não foi possível salvar a receita.');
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
        this.receitas.update((list) => list.filter((r) => r.id !== id));
        this.confirmingId.set(null);
        if (this.editingId() === id) {
          this.cancelEdit();
        }
      },
      error: () => {
        this.actionError.set('Não foi possível desativar a receita.');
        this.confirmingId.set(null);
      },
    });
  }

  /** Formats a monetary amount as Brazilian currency (e.g. 3.000,00). */
  formatAmount(value: number): string {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /** Inserts a new income or replaces the edited one in the local list. */
  private upsert(receita: Income): void {
    this.receitas.update((list) => {
      if (!list)
        return [receita];
      const index = list.findIndex((r) => r.id === receita.id);
      if (index === -1) {
        return [...list, receita];
      }
      const next = [...list];
      next[index] = receita;
      return next;
    });
  }
}
