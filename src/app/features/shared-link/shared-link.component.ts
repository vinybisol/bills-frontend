import { Component, computed, effect, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { DatePipe, DOCUMENT } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PeopleService, type Person } from '../../core/api/people.service';
import {
  SharedLinkService,
  type PersonAccessLink,
} from '../../core/api/shared-link.service';

/**
 * "Compartilhamento" screen (`/settings/receivables/shared`): creates read-only
 * access links so a person can see what they owe, and revokes them.
 * The token is shown only once, right after creation.
 */
@Component({
  selector: 'app-shared-receivables',
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  templateUrl: './shared-link.component.html',
  styleUrl: './shared-link.component.scss',
})
export class SharedLinkComponent {
  private readonly service = inject(SharedLinkService);
  private readonly peopleService = inject(PeopleService);
  private readonly fb = inject(FormBuilder);
  private readonly document = inject(DOCUMENT);

  private readonly peopleResource = rxResource({ stream: () => this.peopleService.list() });
  private readonly linksResource = rxResource({ stream: () => this.service.list() });

  readonly people = computed<Person[]>(() =>
    this.peopleResource.hasValue() ? (this.peopleResource.value() ?? []) : [],
  );

  /** True only on the first load; reloads keep the current list on screen. */
  readonly loading = computed(
    () =>
      (this.peopleResource.isLoading() && !this.peopleResource.hasValue()) ||
      (this.linksResource.isLoading() && !this.linksResource.hasValue()),
  );

  readonly error = computed(() =>
    this.peopleResource.error() || this.linksResource.error()
      ? 'Falha ao carregar os compartilhamentos.'
      : null,
  );

  /** Errors from create/revoke/copy actions (shown above the list). */
  readonly actionError = signal<string | null>(null);
  readonly saving = signal(false);

  /** One-time token returned by the API after creating a link. */
  readonly createdToken = signal<string | null>(null);
  readonly copied = signal(false);

  /** Public URL (`/shared/receivables#token=...`). The token travels in the URL fragment
   *  (never sent to the server or logged) rather than as a path segment or query param. */
  readonly createdLink = computed(() => {
    const token = this.createdToken();
    return token
      ? `${this.document.location.origin}/shared/receivables#token=${encodeURIComponent(token)}`
      : null;
  });

  /** Id of the link awaiting revoke confirmation, if any. */
  readonly confirmingId = signal<number | null>(null);
  /** Id of the link being revoked (request + list reload in flight). */
  readonly revokingId = signal<number | null>(null);
  /** True after a successful revoke until `linksResource` finishes reloading. */
  private readonly awaitingRefresh = signal(false);

  constructor() {
    // `reload()` has no completion callback, so the revoke loading ends when the resource settles.
    effect(() => {
      if (this.awaitingRefresh() && !this.linksResource.isLoading()) {
        this.awaitingRefresh.set(false);
        this.revokingId.set(null);
        this.confirmingId.set(null);
      }
    });
  }

  readonly form = this.fb.nonNullable.group({
    personId: ['', Validators.required],
    expiresAt: [''],
  });

  readonly links = computed<PersonAccessLink[]>(() =>
    this.linksResource.hasValue() ? this.linksResource.value() : [],
  );

  readonly isEmpty = computed(() => !this.loading() && !this.error() && this.links().length === 0);

  load(): void {
    this.peopleResource.reload();
    this.linksResource.reload();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { personId, expiresAt } = this.form.getRawValue();
    this.actionError.set(null);
    this.createdToken.set(null);
    this.copied.set(false);
    this.saving.set(true);

    this.service
      .create({
        personId: Number(personId),
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      })
      .subscribe({
        next: ({ token }) => {
          this.createdToken.set(token);
          this.saving.set(false);
          this.form.reset({ personId: '', expiresAt: '' });
          this.linksResource.reload();
        },
        error: (err: HttpErrorResponse) => {
          this.actionError.set(this.createErrorMessage(err));
          this.saving.set(false);
        },
      });
  }

  async copyLink(): Promise<void> {
    const link = this.createdLink();
    if (!link) {
      return;
    }
    try {
      await navigator.clipboard.writeText(link);
      this.copied.set(true);
    } catch {
      this.actionError.set('Não foi possível copiar. Selecione o link e copie manualmente.');
    }
  }

  dismissToken(): void {
    this.createdToken.set(null);
    this.copied.set(false);
  }

  askRevoke(id: number): void {
    this.confirmingId.set(id);
  }

  cancelRevoke(): void {
    this.confirmingId.set(null);
  }

  confirmRevoke(id: number): void {
    if (this.revokingId() !== null) {
      return;
    }
    this.actionError.set(null);
    this.revokingId.set(id);
    this.service.revoke(id).subscribe({
      next: () => {
        this.linksResource.reload();
        this.awaitingRefresh.set(true);
      },
      error: () => {
        this.actionError.set('Não foi possível revogar o link.');
        this.revokingId.set(null);
        this.confirmingId.set(null);
      },
    });
  }

  private createErrorMessage(err: HttpErrorResponse): string {
    switch (err?.status) {
      case 400:
        return 'Data de expiração inválida. Escolha uma data no futuro.';
      case 404:
        return 'Pessoa não encontrada ou inativa.';
      case 409:
        return 'Essa pessoa já possui um link de acesso.';
      default:
        return 'Não foi possível gerar o link.';
    }
  }
}
