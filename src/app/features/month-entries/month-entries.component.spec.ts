import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { MonthEntriesComponent } from './month-entries.component';
import { EntriesService, type MonthEntries } from '../../core/api/entries.service';
import { ProjectionService, type ProjectionResult } from '../../core/api/projection.service';
import { BillsService, type Bill } from '../../core/api/bills.service';
import { ReceitasService, type Income } from '../../core/api/receitas.service';

describe('MonthEntriesComponent', () => {
  let serviceMock: {
    getEntries: ReturnType<typeof vi.fn>;
    createBillEntry: ReturnType<typeof vi.fn>;
    createIncomeEntry: ReturnType<typeof vi.fn>;
    deleteBillEntry: ReturnType<typeof vi.fn>;
    deleteIncomeEntry: ReturnType<typeof vi.fn>;
    payBillEntry: ReturnType<typeof vi.fn>;
    unpayBillEntry: ReturnType<typeof vi.fn>;
    receiveIncomeEntry: ReturnType<typeof vi.fn>;
    unreceiveIncomeEntry: ReturnType<typeof vi.fn>;
    patchBillEntry: ReturnType<typeof vi.fn>;
    patchIncomeEntry: ReturnType<typeof vi.fn>;
  };
  let projectionMock: { generateYear: ReturnType<typeof vi.fn> };
  let billsMock: { list: ReturnType<typeof vi.fn>; recalculate: ReturnType<typeof vi.fn> };
  let receitasMock: { list: ReturnType<typeof vi.fn> };

  const mockEntries: MonthEntries = {
    year: 2026,
    month: 7,
    bills: [
      {
        id: 'be-1',
        billId: 'b-1',
        name: 'Aluguel',
        category: 'Moradia',
        plannedAmount: 1500,
        actualAmount: null,
        splitRatio: 0.5,
        person: 'Ana',
        effectiveAmount: 1500,
        myShare: 750,
        receivable: true,
        paid: false,
        paidDate: null,
        received: false,
        receivedDate: null,
      },
      {
        id: 'be-2',
        billId: 'b-2',
        name: 'Internet',
        category: 'Utilidades',
        plannedAmount: 100,
        actualAmount: 100,
        splitRatio: 1,
        person: null,
        effectiveAmount: 100,
        myShare: 100,
        receivable: false,
        paid: true,
        paidDate: '2026-07-05T00:00:00Z',
        received: false,
        receivedDate: null,
      },
    ],
    incomes: [
      {
        id: 'ie-1',
        incomeId: 'i-1',
        name: 'Salário',
        plannedAmount: 5000,
        actualAmount: 5200,
        effectiveAmount: 5200,
        received: true,
        receivedDate: '2026-07-01T00:00:00Z',
      },
    ],
    totals: {
      billsPlanned: 1600,
      billsEffective: 100,
      myShare: 850,
      receivable: 750,
      received: 250,
      incomesPlanned: 5000,
      incomesEffective: 5200,
      incomesReceived: 5200,
      saldoPrevisto: 3400,
      saldoReal: 5100,
      receivablePending: 750,
      receivableReceived: 250,
      paidFull: 100,
      saldoPrevistoOtimista: 3400,
      saldoPrevistoPiorCaso: 2650,
      saldoRealizado: 5350,
    },
  };

  const negativeEntries: MonthEntries = {
    ...mockEntries,
    totals: {
      ...mockEntries.totals,
      saldoPrevisto: -500,
      saldoReal: -200,
      saldoPrevistoOtimista: -500,
      saldoPrevistoPiorCaso: -1250,
      saldoRealizado: -200,
    },
  };

  const projectionResult: ProjectionResult = {
    year: 2026,
    billEntriesCreated: 84,
    incomeEntriesCreated: 24,
    skipped: 0,
  };

  const mockOneOffBills: Bill[] = [
    { id: 'b-oneoff-1', name: 'IPVA', categoryId: 'cat-1', kind: 'one_off', defaultAmount: 1200, splitRatio: 1, personId: null, active: true },
    { id: 'b-recurring-1', name: 'Aluguel', categoryId: 'cat-1', kind: 'recurring', defaultAmount: 1500, splitRatio: 1, personId: null, active: true },
  ];

  const mockOneOffIncomes: Income[] = [
    { id: 'i-oneoff-1', name: 'Reembolso', kind: 'one_off', defaultAmount: 500, active: true },
    { id: 'i-recurring-1', name: 'Salário', kind: 'recurring', defaultAmount: 5000, active: true },
  ];

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [MonthEntriesComponent],
      providers: [
        { provide: EntriesService, useValue: serviceMock },
        { provide: ProjectionService, useValue: projectionMock },
        { provide: BillsService, useValue: billsMock },
        { provide: ReceitasService, useValue: receitasMock },
        provideRouter([]),
      ],
    });
    const fixture = TestBed.createComponent(MonthEntriesComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  function createFixture() {
    TestBed.configureTestingModule({
      imports: [MonthEntriesComponent],
      providers: [
        { provide: EntriesService, useValue: serviceMock },
        { provide: ProjectionService, useValue: projectionMock },
        { provide: BillsService, useValue: billsMock },
        { provide: ReceitasService, useValue: receitasMock },
        provideRouter([]),
      ],
    });
    const fixture = TestBed.createComponent(MonthEntriesComponent);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    serviceMock = {
      getEntries: vi.fn(() => of(structuredClone(mockEntries))),
      createBillEntry: vi.fn(() => of(mockEntries.bills[0])),
      createIncomeEntry: vi.fn(() => of(mockEntries.incomes[0])),
      deleteBillEntry: vi.fn(() => of(undefined)),
      deleteIncomeEntry: vi.fn(() => of(undefined)),
      payBillEntry: vi.fn(() => of(undefined)),
      unpayBillEntry: vi.fn(() => of(undefined)),
      receiveIncomeEntry: vi.fn(() => of(undefined)),
      unreceiveIncomeEntry: vi.fn(() => of(undefined)),
      patchBillEntry: vi.fn(() => of(mockEntries.bills[0])),
      patchIncomeEntry: vi.fn(() => of(mockEntries.incomes[0])),
    };
    projectionMock = {
      generateYear: vi.fn(() => of(structuredClone(projectionResult))),
    };
    billsMock = {
      list: vi.fn(() => of(mockOneOffBills)),
      recalculate: vi.fn(() => of({ billId: 1, updatedEntries: 6, skippedPaid: 0, newDefaultAmount: 175 })),
    };
    receitasMock = {
      list: vi.fn(() => of(mockOneOffIncomes)),
    };
  });

  it('loads entries on init and sets bills and incomes', () => {
    const component = createComponent();
    expect(serviceMock.getEntries).toHaveBeenCalled();
    expect(component.bills().length).toBe(2);
    expect(component.incomes().length).toBe(1);
    expect(component.loading()).toBe(false);
    expect(component.error()).toBeNull();
  });

  it('shows loading state while fetching', () => {
    // getEntries never completes → loading remains true
    serviceMock.getEntries = vi.fn(() => new (class {
      subscribe(obs: { next: unknown; error: unknown }) { /* never calls */ }
    })() as never);
    const component = createComponent();
    expect(component.loading()).toBe(true);
  });

  it('shows error state when service fails', () => {
    serviceMock.getEntries = vi.fn(() => throwError(() => new Error('network error')));
    const component = createComponent();
    expect(component.error()).toBe('Falha ao carregar os lançamentos.');
    expect(component.loading()).toBe(false);
    expect(component.bills().length).toBe(0);
  });

  it('isEmpty is true when both bills and incomes are empty', () => {
    serviceMock.getEntries = vi.fn(() => of({ ...mockEntries, bills: [], incomes: [] }));
    const component = createComponent();
    expect(component.isEmpty()).toBe(true);
  });

  it('isEmpty is false when entries exist', () => {
    const component = createComponent();
    expect(component.isEmpty()).toBe(false);
  });

  it('toggles bill status filters and clears a filter when its selected status is clicked again', () => {
    const component = createComponent();

    component.toggleBillFilter('paid');
    expect(component.filteredBills().map((bill) => bill.id)).toEqual(['be-2']);

    component.toggleBillFilter('paid');
    expect(component.billFilter()).toBeNull();
    expect(component.filteredBills().map((bill) => bill.id)).toEqual(['be-1', 'be-2']);

    component.toggleBillFilter('unpaid');
    expect(component.filteredBills().map((bill) => bill.id)).toEqual(['be-1']);
  });

  it('toggles income status filters and clears a filter when its selected status is clicked again', () => {
    const withUnreceivedIncome: MonthEntries = {
      ...mockEntries,
      incomes: [
        ...mockEntries.incomes,
        {
          id: 'ie-2',
          incomeId: 'i-2',
          name: 'Freela',
          plannedAmount: 1000,
          actualAmount: null,
          effectiveAmount: 1000,
          received: false,
          receivedDate: null,
        },
      ],
    };
    serviceMock.getEntries = vi.fn(() => of(structuredClone(withUnreceivedIncome)));
    const component = createComponent();

    component.toggleIncomeFilter('received');
    expect(component.filteredIncomes().map((income) => income.id)).toEqual(['ie-1']);

    component.toggleIncomeFilter('received');
    expect(component.incomeFilter()).toBeNull();
    expect(component.filteredIncomes().map((income) => income.id)).toEqual(['ie-1', 'ie-2']);

    component.toggleIncomeFilter('unreceived');
    expect(component.filteredIncomes().map((income) => income.id)).toEqual(['ie-2']);
  });

  it('keeps expense and income filters independent and toggles the rendered status filter', () => {
    const withUnreceivedIncome: MonthEntries = {
      ...mockEntries,
      incomes: [
        ...mockEntries.incomes,
        {
          id: 'ie-2',
          incomeId: 'i-2',
          name: 'Freela',
          plannedAmount: 1000,
          actualAmount: null,
          effectiveAmount: 1000,
          received: false,
          receivedDate: null,
        },
      ],
    };
    serviceMock.getEntries = vi.fn(() => of(structuredClone(withUnreceivedIncome)));
    const fixture = createFixture();
    const buttons = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'));
    const paidFilter = buttons.find((button) => button.textContent?.trim() === 'Pagas');

    paidFilter?.click();
    fixture.detectChanges();

    const sections = (fixture.nativeElement as HTMLElement).querySelectorAll('.entries-section');
    expect(sections[0].textContent).toContain('Internet');
    expect(sections[0].textContent).not.toContain('Aluguel');
    expect(sections[1].textContent).toContain('Salário');
    expect(sections[1].textContent).toContain('Freela');

    paidFilter?.click();
    fixture.detectChanges();

    expect(sections[0].textContent).toContain('Internet');
    expect(sections[0].textContent).toContain('Aluguel');
    expect(paidFilter?.getAttribute('aria-pressed')).toBe('false');
  });

  it('prevMonth navigates to the previous month and reloads', () => {
    const component = createComponent();
    const initialMonth = component.month();
    component.prevMonth();
    expect(component.month()).toBe(initialMonth === 1 ? 12 : initialMonth - 1);
    expect(serviceMock.getEntries).toHaveBeenCalledTimes(2);
  });

  it.each([
    [0, '.pay-entry-btn', 'requestPay', ['be-1', 'bill', 1500]],
    [0, '.edit-entry-btn', 'requestEdit', ['be-1', 'bill', 1500, null]],
    [0, '.delete-entry-btn', 'requestDelete', ['be-1', 'bill']],
    [0, '.reajust-entry-btn', 'requestRecalculate', ['b-1', 'Aluguel', 1500]],
    [1, '.unpay-entry-btn', 'requestUnpay', ['be-2', 'bill']],
    [2, '.unpay-entry-btn', 'requestUnpay', ['ie-1', 'income']],
    [3, '.pay-entry-btn', 'requestPay', ['ie-2', 'income', 1000]],
    [3, '.edit-entry-btn', 'requestEdit', ['ie-2', 'income', 1000, null]],
    [3, '.delete-entry-btn', 'requestDelete', ['ie-2', 'income']],
  ] as const)('forwards card action %s %s to the correct entry', (index, selector, method, args) => {
    serviceMock.getEntries = vi.fn(() => of({
      ...structuredClone(mockEntries),
      incomes: [
        ...structuredClone(mockEntries.incomes),
        {
          id: 'ie-2', incomeId: 'i-2', name: 'Freela', plannedAmount: 1000,
          actualAmount: null, effectiveAmount: 1000, received: false, receivedDate: null,
        },
      ],
    }));
    const fixture = createFixture();
    const spy = vi.spyOn(fixture.componentInstance, method);
    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('app-month-entry-card');

    (cards[index].querySelector(selector) as HTMLButtonElement).click();

    expect(spy).toHaveBeenCalledWith(...args);
  });

  it('forwards bill and income selection from the cards', () => {
    const fixture = createFixture();
    const component = fixture.componentInstance;
    component.enterSelectionMode();
    fixture.detectChanges();

    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('app-month-entry-card');
    (cards[0].querySelector('input[type="checkbox"]') as HTMLInputElement).click();
    (cards[2].querySelector('input[type="checkbox"]') as HTMLInputElement).click();

    expect([...component.selectedBillEntries()].map((entry) => entry.id)).toEqual(['be-1']);
    expect([...component.selectedIncomeEntries()].map((entry) => entry.id)).toEqual(['ie-1']);
  });

  it('opens and completes the extracted generate-year dialog through its controls', () => {
    const fixture = createFixture();
    const component = fixture.componentInstance;
    component.openGenerateDialog();
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    (root.querySelectorAll('.year-option')[1] as HTMLButtonElement).click();
    fixture.detectChanges();
    (root.querySelector('.dialog-confirm-btn') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(projectionMock.generateYear).toHaveBeenCalledWith(component.nextYear);
    expect(root.querySelector('.dialog-success')?.textContent).toContain('Ano gerado com sucesso');
    (root.querySelector('.dialog-close-btn') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(root.querySelector('.dialog-overlay')).toBeNull();
  });

  it('nextMonth navigates to the next month and reloads', () => {
    const component = createComponent();
    const initialMonth = component.month();
    component.nextMonth();
    expect(component.month()).toBe(initialMonth === 12 ? 1 : initialMonth + 1);
    expect(serviceMock.getEntries).toHaveBeenCalledTimes(2);
  });

  it('prevMonth wraps year back when on January', () => {
    const component = createComponent();
    const initialYear = component.year();
    component.month.set(1);
    component.prevMonth();
    expect(component.month()).toBe(12);
    expect(component.year()).toBe(initialYear - 1);
  });

  it('nextMonth wraps year forward when on December', () => {
    const component = createComponent();
    const initialYear = component.year();
    component.month.set(12);
    component.nextMonth();
    expect(component.month()).toBe(1);
    expect(component.year()).toBe(initialYear + 1);
  });

  it('getEntries is called with the correct year and month', () => {
    const component = createComponent();
    component.year.set(2025);
    component.month.set(3);
    component.load();
    expect(serviceMock.getEntries).toHaveBeenCalledWith(2025, 3);
  });

  it('isSaldoRealizadoNegative is true when saldoRealizado is negative', () => {
    serviceMock.getEntries = vi.fn(() => of(structuredClone(negativeEntries)));
    const component = createComponent();
    expect(component.isSaldoRealizadoNegative()).toBe(true);
  });

  it('isSaldoRealizadoNegative is false when saldoRealizado is positive', () => {
    const component = createComponent();
    expect(component.isSaldoRealizadoNegative()).toBe(false);
  });

  it('isSaldoOtimistaNegative is true when saldoPrevistoOtimista is negative', () => {
    serviceMock.getEntries = vi.fn(() => of(structuredClone(negativeEntries)));
    const component = createComponent();
    expect(component.isSaldoOtimistaNegative()).toBe(true);
  });

  it('isSaldoPiorCasoNegative is true when saldoPrevistoPiorCaso is negative', () => {
    serviceMock.getEntries = vi.fn(() => of(structuredClone(negativeEntries)));
    const component = createComponent();
    expect(component.isSaldoPiorCasoNegative()).toBe(true);
  });

  it('isSaldoPiorCasoNegative is false when saldoPrevistoPiorCaso is positive', () => {
    const component = createComponent();
    expect(component.isSaldoPiorCasoNegative()).toBe(false);
  });

  it('renders the three balances in the month summary', () => {
    const fixture = createFixture();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Saldo previsto (se todos pagarem)');
    expect(text).toContain('R$ 3.400,00');
    expect(text).toContain('Saldo previsto (se ninguém pagar)');
    expect(text).toContain('R$ 2.650,00');
    expect(text).toContain('Saldo realizado (caixa até agora)');
    expect(text).toContain('R$ 5.350,00');
  });

  it('marks the worst-case balance with the alert tone (not the error tone) when negative', () => {
    serviceMock.getEntries = vi.fn(() => of(structuredClone(negativeEntries)));
    const fixture = createFixture();
    const values = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.summary-balance .summary-value'),
    );
    const piorCaso = values.find((el) => el.textContent?.includes('1.250,00'));
    expect(piorCaso?.classList.contains('warning')).toBe(true);
    expect(piorCaso?.classList.contains('negative')).toBe(false);
  });

  it('shows the pending receivable gap between the two planned balances', () => {
    const fixture = createFixture();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('R$ 750,00 a receber pendente');
  });

  it('renders "A receber" (pending) and "Recebido" in the month summary', () => {
    const fixture = createFixture();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('A receber');
    expect(text).toContain('R$ 750,00');
    expect(text).toContain('Recebido');
    expect(text).toContain('R$ 250,00');
  });

  it('shows only received income in "Receitas recebidas", not the unreceived planned fallback', () => {
    // Regression for issue #41: an unreceived income entry (effectiveAmount falls back to planned)
    // must not inflate the "Receitas recebidas" card.
    const withUnreceivedIncome: MonthEntries = {
      ...mockEntries,
      incomes: [
        ...mockEntries.incomes,
        {
          id: 'ie-2',
          incomeId: 'i-2',
          name: 'Freela',
          plannedAmount: 1000,
          actualAmount: null,
          effectiveAmount: 1000,
          received: false,
          receivedDate: null,
        },
      ],
      totals: {
        ...mockEntries.totals,
        incomesPlanned: 6000,
        incomesEffective: 6200, // 5200 (Salário, received) + 1000 (Freela, not received)
        incomesReceived: 5200, // only Salário
      },
    };
    serviceMock.getEntries = vi.fn(() => of(structuredClone(withUnreceivedIncome)));
    const fixture = createFixture();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Receitas recebidas');
    expect(text).toContain('R$ 5.200,00');
    expect(text).not.toContain('R$ 6.200,00');
  });

  it('load() resets error and reloads entries', () => {
    serviceMock.getEntries = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();
    expect(component.error()).not.toBeNull();

    serviceMock.getEntries = vi.fn(() => of(structuredClone(mockEntries)));
    component.load();
    expect(component.error()).toBeNull();
    expect(component.bills().length).toBe(2);
  });

  it('periodLabel shows month name and year', () => {
    const component = createComponent();
    component.year.set(2026);
    component.month.set(7);
    expect(component.periodLabel()).toContain('2026');
    expect(component.periodLabel()).toContain('Julho');
  });

  // --- Generate year dialog ---

  it('openGenerateDialog shows the dialog', () => {
    const component = createComponent();
    expect(component.showGenerateDialog()).toBe(false);
    component.openGenerateDialog();
    expect(component.showGenerateDialog()).toBe(true);
  });

  it('closeGenerateDialog hides the dialog', () => {
    const component = createComponent();
    component.openGenerateDialog();
    component.closeGenerateDialog();
    expect(component.showGenerateDialog()).toBe(false);
  });

  it('closeGenerateDialog does not hide dialog while generating', () => {
    projectionMock.generateYear = vi.fn(() => new (class {
      subscribe() { /* never completes */ }
    })() as never);
    const component = createComponent();
    component.openGenerateDialog();
    component.confirmGenerate();
    component.closeGenerateDialog();
    expect(component.showGenerateDialog()).toBe(true);
  });

  it('cancel (closeGenerateDialog) does not call generateYear', () => {
    const component = createComponent();
    component.openGenerateDialog();
    component.closeGenerateDialog();
    expect(projectionMock.generateYear).not.toHaveBeenCalled();
  });

  it('confirmGenerate calls generateYear with the selected year', () => {
    const component = createComponent();
    component.openGenerateDialog();
    component.generateTargetYear.set(2027);
    component.confirmGenerate();
    expect(projectionMock.generateYear).toHaveBeenCalledWith(2027);
  });

  it('generating is true during the call and false after success', () => {
    let resolve!: (r: ProjectionResult) => void;
    projectionMock.generateYear = vi.fn(
      () => new (class {
        subscribe(obs: { next: (r: ProjectionResult) => void; error: () => void }) {
          resolve = obs.next;
        }
      })() as never,
    );
    const component = createComponent();
    component.openGenerateDialog();
    component.confirmGenerate();

    expect(component.generating()).toBe(true);
    resolve(projectionResult);
    expect(component.generating()).toBe(false);
  });

  it('success stores the result and triggers a reload', () => {
    const component = createComponent();
    const initialCallCount = (serviceMock.getEntries as ReturnType<typeof vi.fn>).mock.calls.length;
    component.openGenerateDialog();
    component.confirmGenerate();

    expect(component.generateResult()).toEqual(projectionResult);
    expect(projectionMock.generateYear).toHaveBeenCalled();
    expect((serviceMock.getEntries as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(initialCallCount);
  });

  it('error shows message and does not close dialog', () => {
    projectionMock.generateYear = vi.fn(() => throwError(() => new Error('server error')));
    const component = createComponent();
    component.openGenerateDialog();
    component.confirmGenerate();

    expect(component.generateError()).toBe('Falha ao gerar os lançamentos. Tente novamente.');
    expect(component.generating()).toBe(false);
    expect(component.showGenerateDialog()).toBe(true);
  });

  it('openGenerateDialog resets previous error and result', () => {
    projectionMock.generateYear = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();
    component.openGenerateDialog();
    component.confirmGenerate();
    expect(component.generateError()).not.toBeNull();

    projectionMock.generateYear = vi.fn(() => of(structuredClone(projectionResult)));
    component.openGenerateDialog();
    expect(component.generateError()).toBeNull();
    expect(component.generateResult()).toBeNull();
  });

  it('generateTargetYear defaults to currentYear', () => {
    const component = createComponent();
    component.openGenerateDialog();
    expect(component.generateTargetYear()).toBe(component.currentYear);
  });

  // --- Add one-off entry dialog ---

  it('uses entered cents as the numeric one-off amount', async () => {
    const fixture = createFixture();
    const component = fixture.componentInstance;
    component.openAddAvulsoDialog('bill');
    component.onTemplateChange('b-oneoff-1');
    fixture.detectChanges();
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('#avulso-amount') as HTMLInputElement;
    expect(input.value).toBe('1,200.00');
    input.value = '12345';
    input.dispatchEvent(new Event('input'));
    component.confirmAddAvulso();
    expect(serviceMock.createBillEntry).toHaveBeenCalledWith(
      expect.objectContaining({ plannedAmount: 123.45 }),
    );
  });

  it('uses entered cents in payment, edit and recalculation dialogs', async () => {
    const fixture = createFixture();
    const component = fixture.componentInstance;
    const enter = (selector: string, digits: string) => {
      const input = fixture.nativeElement.querySelector(selector) as HTMLInputElement;
      input.value = digits;
      input.dispatchEvent(new Event('input'));
    };

    component.requestPay('be-1', 'bill', 10);
    fixture.detectChanges();
    await fixture.whenStable();
    enter('#pay-amount', '12345');
    component.confirmPay();
    expect(serviceMock.payBillEntry).toHaveBeenCalledWith('be-1', 123.45);

    component.requestEdit('be-1', 'bill', 10, null);
    fixture.detectChanges();
    await fixture.whenStable();
    enter('#edit-planned', '12025');
    enter('#edit-actual', '10050');
    component.confirmEdit();
    expect(serviceMock.patchBillEntry).toHaveBeenCalledWith('be-1', {
      plannedAmount: 120.25,
      actualAmount: 100.5,
    });

    component.requestRecalculate('b-1', 'Conta', 10);
    fixture.detectChanges();
    await fixture.whenStable();
    enter('#recalc-amount', '12575');
    component.confirmRecalculate();
    expect(billsMock.recalculate).toHaveBeenCalledWith('b-1', component.year(), component.month(), 125.75);
  });

  it('does not send an empty required amount in any entry dialog', () => {
    const component = createComponent();
    component.openAddAvulsoDialog('bill');
    component.onTemplateChange('b-oneoff-1');
    component.addAvulsoAmount.set(null);
    component.confirmAddAvulso();
    expect(serviceMock.createBillEntry).not.toHaveBeenCalled();
    expect(component.addAvulsoError()).toBeTruthy();

    component.requestPay('be-1', 'bill', 10);
    component.payActualAmount.set(null);
    component.confirmPay();
    expect(serviceMock.payBillEntry).not.toHaveBeenCalled();
    expect(component.payError()).toBeTruthy();

    component.requestEdit('be-1', 'bill', 10, null);
    component.editPlannedAmount.set(null);
    component.confirmEdit();
    expect(serviceMock.patchBillEntry).not.toHaveBeenCalled();
    expect(component.editError()).toBeTruthy();

    component.requestRecalculate('b-1', 'Conta', 10);
    component.recalcNewAmount.set(null);
    component.confirmRecalculate();
    expect(billsMock.recalculate).not.toHaveBeenCalled();
    expect(component.recalcError()).toBeTruthy();
  });

  it('oneOffBills shows only one_off bills after opening dialog', () => {
    const component = createComponent();
    component.openAddAvulsoDialog('bill');
    expect(component.oneOffBills().every((b) => b.kind === 'one_off')).toBe(true);
    expect(component.oneOffBills().length).toBe(1);
  });

  it('oneOffIncomes shows only one_off incomes after opening dialog', () => {
    const component = createComponent();
    component.openAddAvulsoDialog('income');
    expect(component.oneOffIncomes().every((i) => i.kind === 'one_off')).toBe(true);
    expect(component.oneOffIncomes().length).toBe(1);
  });

  it('confirmAddAvulso calls createBillEntry with correct year, month and amount', () => {
    const component = createComponent();
    component.openAddAvulsoDialog('bill');
    component.onTemplateChange('b-oneoff-1');
    component.year.set(2026);
    component.month.set(4);
    component.confirmAddAvulso();

    expect(serviceMock.createBillEntry).toHaveBeenCalledWith({
      billId: 'b-oneoff-1',
      year: 2026,
      month: 4,
      plannedAmount: 1200,
    });
  });

  it('confirmAddAvulso calls createIncomeEntry for income type', () => {
    const component = createComponent();
    component.openAddAvulsoDialog('income');
    component.onTemplateChange('i-oneoff-1');
    component.year.set(2026);
    component.month.set(5);
    component.confirmAddAvulso();

    expect(serviceMock.createIncomeEntry).toHaveBeenCalledWith({
      incomeId: 'i-oneoff-1',
      year: 2026,
      month: 5,
      plannedAmount: 500,
    });
  });

  it('confirmAddAvulso shows error message on 409 conflict', () => {
    serviceMock.createBillEntry = vi.fn(() =>
      throwError(() => ({ status: 409, error: 'conflict' })),
    );
    const component = createComponent();
    component.openAddAvulsoDialog('bill');
    component.onTemplateChange('b-oneoff-1');
    component.confirmAddAvulso();

    expect(component.addAvulsoError()).toBe('Este avulso já foi lançado neste mês.');
    expect(component.showAddAvulsoDialog()).toBe(true);
  });

  it('confirmDelete calls deleteBillEntry and reloads on success', () => {
    const component = createComponent();
    const initialCalls = (serviceMock.getEntries as ReturnType<typeof vi.fn>).mock.calls.length;
    component.requestDelete('be-1', 'bill');
    component.confirmDelete();

    expect(serviceMock.deleteBillEntry).toHaveBeenCalledWith('be-1');
    expect((serviceMock.getEntries as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(initialCalls);
    expect(component.deleteConfirmId()).toBeNull();
  });

  it('confirmDelete shows error message on 409 (entry already paid)', () => {
    serviceMock.deleteBillEntry = vi.fn(() =>
      throwError(() => ({ status: 409, error: 'paid' })),
    );
    const component = createComponent();
    component.requestDelete('be-1', 'bill');
    component.confirmDelete();

    expect(component.deleteError()).toBe(
      'Este lançamento já está pago. Desfaça o pagamento antes de remover.',
    );
    expect(component.deleteConfirmId()).toBe('be-1');
  });

  // --- Pay / receive ---

  it('requestPay sets payDialogId, type, and pre-fills plannedAmount', () => {
    const component = createComponent();
    component.requestPay('be-1', 'bill', 1500);
    expect(component.payDialogId()).toBe('be-1');
    expect(component.payDialogType()).toBe('bill');
    expect(component.payActualAmount()).toBe(1500);
    expect(component.payError()).toBeNull();
  });

  it('cancelPay clears payDialogId', () => {
    const component = createComponent();
    component.requestPay('be-1', 'bill', 1500);
    component.cancelPay();
    expect(component.payDialogId()).toBeNull();
  });

  it('confirmPay calls payBillEntry with actualAmount and reloads on success', () => {
    const component = createComponent();
    const initialCalls = (serviceMock.getEntries as ReturnType<typeof vi.fn>).mock.calls.length;

    component.requestPay('be-1', 'bill', 1500);
    component.confirmPay();

    expect(serviceMock.payBillEntry).toHaveBeenCalledWith('be-1', 1500);
    expect((serviceMock.getEntries as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(initialCalls);
    expect(component.payDialogId()).toBeNull();
    expect(component.paying()).toBe(false);
  });

  it('confirmPay calls receiveIncomeEntry for income type', () => {
    const component = createComponent();
    component.requestPay('ie-1', 'income', 5000);
    component.confirmPay();

    expect(serviceMock.receiveIncomeEntry).toHaveBeenCalledWith('ie-1', 5000);
  });

  it('confirmPay shows error on service failure and stays open', () => {
    serviceMock.payBillEntry = vi.fn(() => throwError(() => new Error('server error')));
    const component = createComponent();
    component.requestPay('be-1', 'bill', 1500);
    component.confirmPay();

    expect(component.payError()).toBe('Falha ao registrar o pagamento. Tente novamente.');
    expect(component.payDialogId()).toBe('be-1');
    expect(component.paying()).toBe(false);
  });

  // --- Unpay / unreceive ---

  it('requestUnpay sets unpayConfirmId and type', () => {
    const component = createComponent();
    component.requestUnpay('be-2', 'bill');
    expect(component.unpayConfirmId()).toBe('be-2');
    expect(component.unpayConfirmType()).toBe('bill');
  });

  it('cancelUnpay clears unpayConfirmId', () => {
    const component = createComponent();
    component.requestUnpay('be-2', 'bill');
    component.cancelUnpay();
    expect(component.unpayConfirmId()).toBeNull();
  });

  it('confirmUnpay calls unpayBillEntry and reloads on success', () => {
    const component = createComponent();
    const initialCalls = (serviceMock.getEntries as ReturnType<typeof vi.fn>).mock.calls.length;

    component.requestUnpay('be-2', 'bill');
    component.confirmUnpay();

    expect(serviceMock.unpayBillEntry).toHaveBeenCalledWith('be-2');
    expect((serviceMock.getEntries as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(initialCalls);
    expect(component.unpayConfirmId()).toBeNull();
  });

  it('confirmUnpay calls unreceiveIncomeEntry for income type', () => {
    const component = createComponent();
    component.requestUnpay('ie-1', 'income');
    component.confirmUnpay();

    expect(serviceMock.unreceiveIncomeEntry).toHaveBeenCalledWith('ie-1');
  });

  it('confirmUnpay shows error on service failure', () => {
    serviceMock.unpayBillEntry = vi.fn(() => throwError(() => new Error('server error')));
    const component = createComponent();
    component.requestUnpay('be-2', 'bill');
    component.confirmUnpay();

    expect(component.unpayError()).toBe('Falha ao desfazer o pagamento. Tente novamente.');
    expect(component.unpayConfirmId()).toBe('be-2');
    expect(component.unpaying()).toBe(false);
  });

  // --- Edit entry (PATCH) ---

  it('requestEdit sets editEntryId, type, and amounts', () => {
    const component = createComponent();

    component.requestEdit('be-1', 'bill', 1500, 1450);

    expect(component.editEntryId()).toBe('be-1');
    expect(component.editEntryType()).toBe('bill');
    expect(component.editPlannedAmount()).toBe(1500);
    expect(component.editActualAmount()).toBe(1450);
    expect(component.editError()).toBeNull();
  });

  it('cancelEdit clears editEntryId', () => {
    const component = createComponent();
    component.requestEdit('be-1', 'bill', 1500, null);

    component.cancelEdit();

    expect(component.editEntryId()).toBeNull();
  });

  it('confirmEdit calls patchBillEntry with plannedAmount when actualAmount is null', () => {
    const component = createComponent();
    component.requestEdit('be-1', 'bill', 1600, null);

    component.confirmEdit();

    expect(serviceMock.patchBillEntry).toHaveBeenCalledWith('be-1', { plannedAmount: 1600 });
  });

  it('confirmEdit calls patchBillEntry with both amounts when actualAmount is set', () => {
    const component = createComponent();
    component.requestEdit('be-1', 'bill', 1600, 1550);

    component.confirmEdit();

    expect(serviceMock.patchBillEntry).toHaveBeenCalledWith('be-1', { plannedAmount: 1600, actualAmount: 1550 });
  });

  it('confirmEdit calls patchIncomeEntry for income type', () => {
    const component = createComponent();
    component.requestEdit('ie-1', 'income', 5500, null);

    component.confirmEdit();

    expect(serviceMock.patchIncomeEntry).toHaveBeenCalledWith('ie-1', { plannedAmount: 5500 });
  });

  it('confirmEdit reloads on success and closes dialog', () => {
    const component = createComponent();
    component.requestEdit('be-1', 'bill', 1600, null);
    vi.clearAllMocks();
    serviceMock.getEntries = vi.fn(() => of(structuredClone(mockEntries)));
    serviceMock.patchBillEntry = vi.fn(() => of(mockEntries.bills[0]));

    component.confirmEdit();

    expect(serviceMock.getEntries).toHaveBeenCalled();
    expect(component.editEntryId()).toBeNull();
    expect(component.editing()).toBe(false);
  });

  it('confirmEdit shows imutabilidade message on 409', () => {
    serviceMock.patchBillEntry = vi.fn(() => throwError(() => ({ status: 409 })));
    const component = createComponent();
    component.requestEdit('be-1', 'bill', 1600, null);

    component.confirmEdit();

    expect(component.editError()).toBe('Lançamento já está pago. Desfaça o pagamento antes de editar.');
    expect(component.editEntryId()).toBe('be-1');
    expect(component.editing()).toBe(false);
  });

  it('confirmEdit shows generic error on other failure', () => {
    serviceMock.patchBillEntry = vi.fn(() => throwError(() => ({ status: 500 })));
    const component = createComponent();
    component.requestEdit('be-1', 'bill', 1600, null);

    component.confirmEdit();

    expect(component.editError()).toBe('Falha ao salvar as alterações. Tente novamente.');
  });

  // --- Recalculate (reajuste) ---

  it('requestRecalculate sets recalcBillId, name, amount and defaults from/year to current month', () => {
    const component = createComponent();

    component.requestRecalculate('bill-42', 'Energia', 150);

    expect(component.recalcBillId()).toBe('bill-42');
    expect(component.recalcBillName()).toBe('Energia');
    expect(component.recalcNewAmount()).toBe(150);
    expect(component.recalcFromYear()).toBe(component.year());
    expect(component.recalcFromMonth()).toBe(component.month());
    expect(component.recalcResult()).toBeNull();
    expect(component.recalcError()).toBeNull();
  });

  it('cancelRecalculate clears recalcBillId', () => {
    const component = createComponent();
    component.requestRecalculate('bill-42', 'Energia', 150);

    component.cancelRecalculate();

    expect(component.recalcBillId()).toBeNull();
  });

  it('confirmRecalculate calls recalculate with fromYear, fromMonth and newAmount', () => {
    const component = createComponent();
    component.requestRecalculate('bill-42', 'Energia', 175);

    component.confirmRecalculate();

    expect(billsMock.recalculate).toHaveBeenCalledWith(
      'bill-42',
      component.year(),
      component.month(),
      175,
    );
  });

  it('confirmRecalculate on success sets recalcResult and reloads entries', () => {
    vi.clearAllMocks();
    serviceMock.getEntries = vi.fn(() => of(structuredClone(mockEntries)));
    billsMock.recalculate = vi.fn(() => of({ billId: 42, updatedEntries: 6, skippedPaid: 1, newDefaultAmount: 175 }));
    const component = createComponent();
    component.requestRecalculate('bill-42', 'Energia', 175);

    component.confirmRecalculate();

    expect(component.recalcResult()?.updatedEntries).toBe(6);
    expect(component.recalcResult()?.skippedPaid).toBe(1);
    expect(component.recalculating()).toBe(false);
    expect(serviceMock.getEntries).toHaveBeenCalled();
  });

  it('confirmRecalculate does not close dialog on success (shows result instead)', () => {
    const component = createComponent();
    component.requestRecalculate('bill-42', 'Energia', 175);

    component.confirmRecalculate();

    expect(component.recalcBillId()).toBe('bill-42');
  });

  it('confirmRecalculate shows 400 error message on bad request', () => {
    billsMock.recalculate = vi.fn(() => throwError(() => ({ status: 400 })));
    const component = createComponent();
    component.requestRecalculate('bill-42', 'Energia', 175);

    component.confirmRecalculate();

    expect(component.recalcError()).toBe('Dados inválidos. Verifique o mês (1–12) e o valor (≥ 0).');
    expect(component.recalculating()).toBe(false);
  });

  it('confirmRecalculate shows 404 error message when bill not found', () => {
    billsMock.recalculate = vi.fn(() => throwError(() => ({ status: 404 })));
    const component = createComponent();
    component.requestRecalculate('bill-42', 'Energia', 175);

    component.confirmRecalculate();

    expect(component.recalcError()).toBe('Conta não encontrada.');
  });

  it('confirmRecalculate shows generic error on server failure', () => {
    billsMock.recalculate = vi.fn(() => throwError(() => ({ status: 500 })));
    const component = createComponent();
    component.requestRecalculate('bill-42', 'Energia', 175);

    component.confirmRecalculate();

    expect(component.recalcError()).toBe('Falha ao aplicar o reajuste. Tente novamente.');
  });
});
