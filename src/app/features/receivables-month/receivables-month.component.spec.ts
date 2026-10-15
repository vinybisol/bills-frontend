import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ReceivablesMonthComponent } from './receivables-month.component';
import { ReceivablesService, type ReceivablesMonth } from '../../core/api/receivables.service';

describe('ReceivablesMonthComponent', () => {
  let serviceMock: {
    getMonth: ReturnType<typeof vi.fn>;
    mark: ReturnType<typeof vi.fn>;
    unmark: ReturnType<typeof vi.fn>;
    markBatch: ReturnType<typeof vi.fn>;
  };

  const mockMonth: ReceivablesMonth = {
    year: 2026,
    month: 7,
    byPerson: [
      {
        personId: '1',
        name: 'Esposa',
        totalDevido: 1000,
        jaRecebido: 300,
        pendente: 700,
        items: [
          { entryId: 'e1', bill: 'Aluguel', receivable: 500, received: false },
          { entryId: 'e2', bill: 'Internet', receivable: 200, received: false },
          { entryId: 'e3', bill: 'Água', receivable: 300, received: true },
        ],
      },
    ],
    totalPendenteGeral: 700,
  };

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [ReceivablesMonthComponent],
      providers: [{ provide: ReceivablesService, useValue: serviceMock }, provideRouter([])],
    });
    const fixture = TestBed.createComponent(ReceivablesMonthComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  beforeEach(() => {
    serviceMock = {
      getMonth: vi.fn(() => of(structuredClone(mockMonth))),
      mark: vi.fn(() => of(undefined)),
      unmark: vi.fn(() => of(undefined)),
      markBatch: vi.fn(() => of({ marked: 2 })),
    };
  });

  it('loads the month on init', () => {
    const { component } = createComponent();
    expect(serviceMock.getMonth).toHaveBeenCalled();
    expect(component.byPerson().length).toBe(1);
    expect(component.totalPendenteGeral()).toBe(700);
    expect(component.loading()).toBe(false);
  });

  it('shows loading state while fetching', () => {
    serviceMock.getMonth = vi.fn(() => new (class {
      subscribe() { /* never resolves */ }
    })() as never);
    const { component } = createComponent();
    expect(component.loading()).toBe(true);
  });

  it('shows error state when service fails', () => {
    serviceMock.getMonth = vi.fn(() => throwError(() => new Error('boom')));
    const { component } = createComponent();
    expect(component.error()).toBe('Falha ao carregar o painel de recebíveis.');
  });

  it('shows empty state when nobody owes anything', () => {
    serviceMock.getMonth = vi.fn(() => of({ ...mockMonth, byPerson: [], totalPendenteGeral: 0 }));
    const { component } = createComponent();
    expect(component.isEmpty()).toBe(true);
  });

  it('toggleReceived calls mark for an unreceived item and reloads', () => {
    const { component } = createComponent();
    const initialCalls = (serviceMock.getMonth as ReturnType<typeof vi.fn>).mock.calls.length;

    component.toggleReceived('e1', false);

    expect(serviceMock.mark).toHaveBeenCalledWith('e1');
    expect((serviceMock.getMonth as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(initialCalls);
  });

  it('toggleReceived calls unmark for a received item', () => {
    const { component } = createComponent();
    component.toggleReceived('e3', true);
    expect(serviceMock.unmark).toHaveBeenCalledWith('e3');
  });

  it('toggleReceived shows an error message on failure', () => {
    serviceMock.mark = vi.fn(() => throwError(() => new Error('boom')));
    const { component } = createComponent();
    component.toggleReceived('e1', false);
    expect(component.toggleError()).toBe('Falha ao atualizar o recebimento. Tente novamente.');
  });

  // --- Selection mode ---

  it('enterSelectionMode sets the person and clears prior selection', () => {
    const { component } = createComponent();
    component.enterSelectionMode('1');
    expect(component.selectionModePersonId()).toBe('1');
    expect(component.selectedEntryIds().size).toBe(0);
  });

  it('toggleSelected adds and removes an entry id, and selectedTotal sums correctly', () => {
    const { component } = createComponent();
    component.enterSelectionMode('1');

    component.toggleSelected('e1');
    component.toggleSelected('e2');
    expect(component.selectedTotal()).toBe(700);

    component.toggleSelected('e1');
    expect(component.selectedTotal()).toBe(200);
  });

  it('requestBatchConfirm does nothing when nothing is selected', () => {
    const { component } = createComponent();
    component.enterSelectionMode('1');
    component.requestBatchConfirm();
    expect(component.batchConfirming()).toBe(false);
  });

  it('confirmBatchMark calls markBatch with exactly the selected entry ids', () => {
    const { component } = createComponent();
    component.enterSelectionMode('1');
    component.toggleSelected('e1');
    component.toggleSelected('e2');
    component.requestBatchConfirm();

    component.confirmBatchMark();

    expect(serviceMock.markBatch).toHaveBeenCalledWith(['e1', 'e2']);
  });

  it('batch success shows feedback with the marked count and reloads', () => {
    const { component } = createComponent();
    const initialCalls = (serviceMock.getMonth as ReturnType<typeof vi.fn>).mock.calls.length;
    component.enterSelectionMode('1');
    component.toggleSelected('e1');
    component.toggleSelected('e2');
    component.requestBatchConfirm();

    component.confirmBatchMark();

    expect(component.batchFeedback()).toBe('2 conta(s) marcada(s) como recebidas.');
    expect((serviceMock.getMonth as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(initialCalls);
    expect(component.selectionModePersonId()).toBeNull();
  });

  it('batch failure shows an error and stays in selection mode', () => {
    serviceMock.markBatch = vi.fn(() => throwError(() => new Error('boom')));
    const { component } = createComponent();
    component.enterSelectionMode('1');
    component.toggleSelected('e1');
    component.requestBatchConfirm();

    component.confirmBatchMark();

    expect(component.batchError()).toBe('Falha ao marcar as contas selecionadas. Tente novamente.');
    expect(component.selectionModePersonId()).toBe('1');
  });

  it('exitSelectionMode clears the selection state', () => {
    const { component } = createComponent();
    component.enterSelectionMode('1');
    component.toggleSelected('e1');
    component.exitSelectionMode();
    expect(component.selectionModePersonId()).toBeNull();
    expect(component.selectedEntryIds().size).toBe(0);
  });

  it('prevMonth and nextMonth reload the panel', () => {
    const { component } = createComponent();
    component.nextMonth();
    expect(serviceMock.getMonth).toHaveBeenCalledTimes(2);
    component.prevMonth();
    expect(serviceMock.getMonth).toHaveBeenCalledTimes(3);
  });
});
