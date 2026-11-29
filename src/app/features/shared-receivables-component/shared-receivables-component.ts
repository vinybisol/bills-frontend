import { Component, computed, inject, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { rxResource } from '@angular/core/rxjs-interop';
import type { ReceivablePerson } from '../../core/api/receivables.service';
import { SharedReceivablesService } from '../../core/api/shared-receivables-service';

/**
 * Public, read-only page (`/shared/receivables/:token`) opened from a shared link:
 * shows what the link's person owes in the current month. Totals come from the API.
 */
@Component({
  selector: 'app-shared-receivables',
  imports: [DatePipe],
  templateUrl: './shared-receivables-component.html',
  styleUrl: './shared-receivables-component.scss',
})
export class SharedReceivablesComponent {
  private readonly service = inject(SharedReceivablesService);

  /** Bound from the `:token` route param (withComponentInputBinding). */
  readonly token = input.required<string>();

  protected readonly receivables = rxResource({
    params: () => this.token(),
    stream: ({ params }) => this.service.getByToken(params),
  });

  readonly byPerson = computed<ReceivablePerson[]>(() =>
    this.receivables.hasValue() ? (this.receivables.value()?.byPerson ?? []) : [],
  );

  /** First day of the month returned by the API, for display only. */
  readonly referenceMonth = computed(() => {
    const value = this.receivables.hasValue() ? this.receivables.value() : undefined;
    return value ? new Date(value.year, value.month - 1, 1) : null;
  });

  /** Null while there is no error; otherwise the message for the failure. */
  readonly errorMessage = computed<string | null>(() => {
    const error = this.receivables.error();
    if (!error) {
      return null;
    }
    const status = error instanceof HttpErrorResponse ? error.status : (error.cause as HttpErrorResponse | undefined)?.status;
    switch (status) {
      case 400:
      case 404:
        return 'Link inválido. Confira se ele foi copiado por completo.';
      case 403:
        return 'Este link expirou ou foi revogado. Peça um novo link.';
      default:
        return 'Falha ao buscar os dados!';
    }
  });

  /** Only unexpected failures are worth retrying; an invalid/expired link stays invalid. */
  readonly canRetry = computed(() => this.errorMessage() === 'Falha ao buscar os dados!');

  reload(): void {
    this.receivables.reload();
  }

  formatAmount(value: number): string {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
