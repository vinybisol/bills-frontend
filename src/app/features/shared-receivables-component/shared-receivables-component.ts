import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { tap } from 'rxjs';
import { SharedReceivablePerson, SharedReceivablesService } from '../../core/api/shared-receivables-service';

@Component({
  imports: [RouterLink],
  selector: 'app-shared-receivables-component',
  styleUrl: './shared-receivables-component.scss',
  templateUrl: './shared-receivables-component.html',
})
export class SharedReceivablesComponent {
  protected parms = signal('');
  private activatedRoute = inject(ActivatedRoute)
  private service = inject(SharedReceivablesService);

  readonly byPerson = computed<SharedReceivablePerson[]>(() => {
    return this.receivebles.value()?.byPerson ?? []
  }
  );

  private token = computed(() => {
    const splited = this.parms().split('.');
    if (splited.length < 2)
      return '';
    if (this.parms().length < 50)
      return '';

    return this.parms();
  });

  protected receivebles = rxResource({
    params: () => {
      if (this.token().length > 0)
        return this.token();

      return undefined;
    },
    stream: (token) => {
      return this.service.getByToken(token.params);
    }
  });

  constructor() {
    this.activatedRoute.params.subscribe({
      next: (params) => {
        this.parms.set(params['token']);
      }
    });
  }

  formatAmount(value: number): string {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
