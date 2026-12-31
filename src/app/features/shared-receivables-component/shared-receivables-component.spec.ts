import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { LOCALE_ID } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { of, throwError } from 'rxjs';
import { SharedReceivablesComponent } from './shared-receivables-component';
import { SharedReceivablesService } from '../../core/api/shared-receivables-service';
import type { ReceivablesMonth } from '../../core/api/receivables.service';

describe('SharedReceivablesComponent', () => {
  let fixture: ComponentFixture<SharedReceivablesComponent>;
  let serviceMock: { getByToken: ReturnType<typeof vi.fn> };

  const token = 'payload.signature';
  const response: ReceivablesMonth = {
    year: 2026,
    month: 10,
    byPerson: [
      {
        personId: 'person-1',
        name: 'Maria',
        totalDevido: 125.5,
        jaRecebido: 25.5,
        pendente: 100,
        items: [
          { entryId: 'entry-1', bill: 'Internet', receivable: 100, received: false },
          { entryId: 'entry-2', bill: 'Luz', receivable: 25.5, received: true },
        ],
      },
    ],
    totalPendenteGeral: 100,
  };

  async function render(fragment: string | null = `token=${token}`): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      imports: [SharedReceivablesComponent],
      providers: [
        { provide: LOCALE_ID, useValue: 'pt-BR' },
        { provide: SharedReceivablesService, useValue: serviceMock },
        { provide: ActivatedRoute, useValue: { fragment: of(fragment) } },
      ],
    });

    fixture = TestBed.createComponent(SharedReceivablesComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function failWith(status: number) {
    serviceMock.getByToken = vi.fn(() => throwError(() => new HttpErrorResponse({ status })));
  }

  beforeAll(() => registerLocaleData(localePt));

  beforeEach(() => {
    serviceMock = { getByToken: vi.fn(() => of(structuredClone(response))) };
  });

  it('loads the receivables for the token in the URL fragment and renders the API totals', async () => {
    const element = await render();

    expect(serviceMock.getByToken).toHaveBeenCalledWith(token);
    expect(element.textContent).toContain('Pendências de outubro/2026');
    expect(element.textContent).toContain('Maria');
    expect(element.textContent).toContain('Pendente: R$ 100,00');
    expect(element.textContent).toContain('Devido: R$ 125,50');
    expect(element.textContent).toContain('Já pago: R$ 25,50');
    expect(element.textContent).toContain('Internet');
    expect(element.querySelector('.item-status.received')?.textContent?.trim()).toBe('Pago');
  });

  it('shows the invalid-link message when there is no token in the fragment', async () => {
    const element = await render(null);

    expect(serviceMock.getByToken).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Link inválido');
  });

  it('shows the empty state when nothing is owed in the month', async () => {
    serviceMock.getByToken = vi.fn(() => of({ ...response, byPerson: [], totalPendenteGeral: 0 }));

    const element = await render();

    expect(element.textContent).toContain('Nenhuma pendência neste mês.');
  });

  it.each([400, 404])('shows an invalid-link message without retry on %i', async (status) => {
    failWith(status);

    const element = await render();

    expect(element.textContent).toContain('Link inválido');
    expect(element.querySelector('.retry-btn')).toBeNull();
  });

  it('shows an expired/revoked message without retry on 403', async () => {
    failWith(403);

    const element = await render();

    expect(element.textContent).toContain('expirou ou foi revogado');
    expect(element.querySelector('.retry-btn')).toBeNull();
  });

  it('shows a generic error with retry on unexpected failures, and retries', async () => {
    failWith(500);
    const element = await render();

    expect(element.textContent).toContain('Falha ao buscar os dados!');
    serviceMock.getByToken.mockReturnValue(of(structuredClone(response)));
    (element.querySelector('.retry-btn') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(serviceMock.getByToken).toHaveBeenCalledTimes(2);
    expect(element.textContent).toContain('Maria');
  });

  it('formats amounts using the Brazilian locale', async () => {
    await render();

    expect(fixture.componentInstance.formatAmount(1234.5)).toBe('1.234,50');
  });
});

