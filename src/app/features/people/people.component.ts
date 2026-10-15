import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PeopleService, type Person } from '../../core/api/people.service';

@Component({
  selector: 'app-people',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './people.component.html',
  styleUrl: './people.component.scss',
})
export class PeopleComponent {
  private readonly service = inject(PeopleService);
  private readonly fb = inject(FormBuilder);

  readonly people = signal<Person[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  /** Errors from create/edit/deactivate actions (shown above the form). */
  readonly actionError = signal<string | null>(null);
  readonly saving = signal(false);

  /** `null` = creating; otherwise the id of the person being edited. */
  readonly editingId = signal<string | null>(null);
  /** Id of the person awaiting deactivate confirmation, if any. */
  readonly confirmingId = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
  });

  readonly isEmpty = computed(
    () => !this.loading() && !this.error() && this.people()?.length === 0,
  );

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.list().subscribe({
      next: (people) => {
        this.people.set(people);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Falha ao carregar as pessoas.');
        this.loading.set(false);
      },
    });
  }

  startEdit(person: Person): void {
    this.editingId.set(person.id);
    this.actionError.set(null);
    this.form.setValue({ name: person.name });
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
        this.actionError.set('Não foi possível salvar a pessoa.');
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
        this.people.update((list) => list.filter((p) => p.id !== id));
        this.confirmingId.set(null);
        if (this.editingId() === id) {
          this.cancelEdit();
        }
      },
      error: () => {
        this.actionError.set('Não foi possível desativar a pessoa.');
        this.confirmingId.set(null);
      },
    });
  }

  /** Inserts a new person or replaces the edited one in the local list. */
  private upsert(person: Person): void {
    this.people.update((list) => {
      if (!list)
        return [person];
      const index = list.findIndex((p) => p.id === person.id);
      if (index === -1) {
        return [...list, person];
      }
      const next = [...list];
      next[index] = person;
      return next;
    });
  }
}
