import { Component, computed, inject, signal } from '@angular/core';
import { SharedReceivablesService } from '../../core/api/shared-receivables-service';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { PeopleService, Person } from '../../core/api/people.service';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize, map, of, tap } from 'rxjs';
import { DatePipe } from '@angular/common';

interface PersonsAccessLink {
  id: number,
  personName: string,
  expiresAt: string | null,
  isRevoked: boolean
}

@Component({
  imports: [RouterModule, ReactiveFormsModule, DatePipe],
  selector: 'app-shared-receivables-component',
  styleUrl: './shared-receivables-component.scss',
  templateUrl: './shared-receivables-component.html',
})
export class SharedReceivablesComponent {
  private readonly service = inject(SharedReceivablesService);
  private readonly peopleService = inject(PeopleService);

  protected readonly expiresAt = new FormControl<string | null>(null);

  readonly people = signal<Person[]>([]);
  readonly selectPerson = signal<number>(-1);
  readonly errorMessage = signal<string>('');
  readonly saving = signal(false);

  readonly listPersons = rxResource({
    stream: () => {
      return this.peopleService.list().pipe(
        tap((data: Person[]) => {
          const blank: Person = { active: false, id: '-1', name: '' };
          this.people.set([blank, ...data]);
        }),
      );
    },
  });

  readonly listPersonsAccessLink = rxResource({
    stream: () => {
      return this.service.list().pipe(
        map(data => {
          data = data ?? [];
          const people = data.map<PersonsAccessLink>(person => {
            const isRevoked = person.revokeAt ? true : false;
            return { id: person.id, personName: person.personName, expiresAt: person.expiresAt, isRevoked: isRevoked }
          });
          return people;
        })
      );
    },
  });

  readonly validSelectPersonId = computed(() => {
    return this.selectPerson() != -1;
  })

  readonly canAdd = computed(() => {
    return this.validSelectPersonId() && !this.listPersons.isLoading();
  })

  onPersonChange(event: Event) {
    const id = (event.target as HTMLSelectElement).value;
    const personId = Number.parseInt(id, 10);
    this.selectPerson.set(Number.isNaN(personId) ? -1 : personId);
  }

  onSave() {
    if (this.validSelectPersonId() == false)
      return;

    this.saving.set(true);
    const date = this.toDate();
    const expiresAt = date ? date.toISOString() : null;

    this.service.create({ personId: this.selectPerson(), expiresAt: expiresAt })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (data) => {
          console.log(data)
          this.listPersonsAccessLink.reload()
        },
        error: (err) => {
          this.errorMessage.set(err)
          console.error(err)
        },
      });
  }

  toDate(): Date | null {
    const v = this.expiresAt.value;
    return v ? new Date(v) : null;
  }

  onRevoke(id: number) {
    this.service.revoke(id).subscribe({
      next: () => this.listPersonsAccessLink.reload(),
      error: err => {
        this.errorMessage.set(err)
        console.error(err)
      },
    });
  }
}
