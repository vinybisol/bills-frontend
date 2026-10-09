import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CategoriesService, type Category } from '../../core/api/categories.service';

@Component({
  selector: 'app-categories',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.scss',
})
export class CategoriesComponent {
  private readonly service = inject(CategoriesService);
  private readonly fb = inject(FormBuilder);

  readonly categories = signal<Category[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  /** Errors from create/edit/deactivate actions (shown above the form). */
  readonly actionError = signal<string | null>(null);
  readonly saving = signal(false);

  /** `null` = creating; otherwise the id of the category being edited. */
  readonly editingId = signal<string | null>(null);
  /** Id of the category awaiting deactivate confirmation, if any. */
  readonly confirmingId = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
  });

  readonly isEmpty = computed(
    () => !this.loading() && !this.error() && this.categories().length === 0,
  );

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.list().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Falha ao carregar as categorias.');
        this.loading.set(false);
      },
    });
  }

  startEdit(category: Category): void {
    this.editingId.set(category.id);
    this.actionError.set(null);
    this.form.setValue({ name: category.name });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.actionError.set(null);
    this.form.reset({ name: '' });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const name = this.form.getRawValue().name.trim();
    const id = this.editingId();
    this.actionError.set(null);
    this.saving.set(true);

    const request$ = id ? this.service.update(id, { name }) : this.service.create({ name });

    request$.subscribe({
      next: (saved) => {
        this.upsert(saved);
        this.saving.set(false);
        this.cancelEdit();
      },
      error: () => {
        this.actionError.set('Não foi possível salvar a categoria.');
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
        this.categories.update((list) => list.filter((c) => c.id !== id));
        this.confirmingId.set(null);
        if (this.editingId() === id) {
          this.cancelEdit();
        }
      },
      error: () => {
        this.actionError.set('Não foi possível desativar a categoria.');
        this.confirmingId.set(null);
      },
    });
  }

  /** Inserts a new category or replaces the edited one in the local list. */
  private upsert(category: Category): void {
    this.categories.update((list) => {
      if (!list)
        return [category];
      const index = list.findIndex((c) => c.id === category.id);
      if (index === -1) {
        return [...list, category];
      }
      const next = [...list];
      next[index] = category;
      return next;
    });
  }
}
