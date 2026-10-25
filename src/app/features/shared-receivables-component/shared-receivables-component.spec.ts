import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { SharedReceivablesComponent } from './shared-receivables-component';
import {
  SharedReceivablesService,
  type SharedReceivablesMonth,
} from '../../core/api/shared-receivables-service';

describe('SharedReceivablesComponent', () => {
  let fixture: ComponentFixture<SharedReceivablesComponent>;
  let serviceMock: { getByToken: ReturnType<typeof vi.fn> };

  const token = `${'a'.repeat(48)}.signature`;
  const response: SharedReceivablesMonth = {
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
        ],
      },
    ],
    totalPendenteGeral: 100,
  };

  async function createComponent(routeToken: string) {
    TestBed.configureTestingModule({
      imports: [SharedReceivablesComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { params: of({ token: routeToken }) } },
        { provide: SharedReceivablesService, useValue: serviceMock },
      ],
    });

    fixture = TestBed.createComponent(SharedReceivablesComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(async () => {
    serviceMock = { getByToken: vi.fn(() => of(structuredClone(response))) };
  });

  it('loads and renders receivables for a valid token', async () => {
    const rendered = await createComponent(token);
    const element = rendered.nativeElement as HTMLElement;

    expect(serviceMock.getByToken).toHaveBeenCalledWith(token);
    expect(element.textContent).toContain('Exibindo dados de Maria');
    expect(element.textContent).toContain('Pendente: R$ 100,00');
    expect(element.textContent).toContain('Internet');
    expect(element.textContent).toContain('Pendente');
  });

  it('does not request data for an invalid token', async () => {
    const rendered = await createComponent('short.token');

    expect(serviceMock.getByToken).not.toHaveBeenCalled();
    expect((rendered.nativeElement as HTMLElement).textContent).toContain(
      'Você não deve no mês atual',
    );
  });

  it('shows an error when loading receivables fails', async () => {
    serviceMock.getByToken = vi.fn(() => throwError(() => new Error('request failed')));
    const rendered = await createComponent(token);

    expect((rendered.nativeElement as HTMLElement).textContent).toContain(
      'Falha ao buscar os dados!',
    );
  });

  it('formats amounts using the Brazilian locale', async () => {
    const rendered = await createComponent('short.token');

    expect(rendered.componentInstance.formatAmount(1234.5)).toBe('1.234,50');
  });
});
