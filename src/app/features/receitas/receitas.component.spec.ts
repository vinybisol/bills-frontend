import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ReceitasComponent } from './receitas.component';
import { ReceitasService, type Income } from '../../core/api/receitas.service';

describe('ReceitasComponent', () => {
  let serviceMock: {
    list: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    deactivate: ReturnType<typeof vi.fn>;
  };

  const incomes: Income[] = [
    { id: '1', name: 'Salário', kind: 'recurring', defaultAmount: 3000, active: true },
    { id: '2', name: 'Freelance', kind: 'one_off', defaultAmount: 500, active: true },
  ];

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [ReceitasComponent],
      providers: [{ provide: ReceitasService, useValue: serviceMock }, provideRouter([])],
    });
    const fixture = TestBed.createComponent(ReceitasComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  beforeEach(() => {
    serviceMock = {
      list: vi.fn(() => of(structuredClone(incomes))),
      create: vi.fn(),
      update: vi.fn(),
      deactivate: vi.fn(() => of(undefined)),
    };
  });

  it('submits the entered cents as a numeric income amount', () => {
    createComponent();
    const fixture = TestBed.createComponent(ReceitasComponent);
    const component = fixture.componentInstance;
    component.form.patchValue({ name: 'Salário' });
    serviceMock.create = vi.fn(() => of(incomes[0]));
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('[formControlName="defaultAmount"]') as HTMLInputElement;
    input.value = '12025';
    input.dispatchEvent(new Event('input'));
    component.submit();
    expect(serviceMock.create).toHaveBeenCalledWith(expect.objectContaining({ defaultAmount: 120.25 }));
  });

  it('loads active incomes on init', () => {
    const component = createComponent();
    expect(serviceMock.list).toHaveBeenCalled();
    expect(component.receitas().length).toBe(2);
    expect(component.loading()).toBe(false);
    expect(component.isEmpty()).toBe(false);
  });

  it('shows an error when loading fails', () => {
    serviceMock.list = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();
    expect(component.error()).toBe('Falha ao carregar as receitas.');
    expect(component.loading()).toBe(false);
  });

  it('reports the empty state when there are no incomes', () => {
    serviceMock.list = vi.fn(() => of([]));
    const component = createComponent();
    expect(component.isEmpty()).toBe(true);
  });

  it('does not create when the form is invalid', () => {
    const component = createComponent();
    component.form.setValue({ name: 'A', kind: 'recurring', defaultAmount: 0 });
    component.submit();
    expect(serviceMock.create).not.toHaveBeenCalled();
    expect(component.form.controls.name.touched).toBe(true);
  });

  it('creates an income with trimmed name and appends it to the list', () => {
    const created: Income = {
      id: '3',
      name: 'Aluguel',
      kind: 'recurring',
      defaultAmount: 1200,
      active: true,
    };
    serviceMock.create = vi.fn(() => of(created));
    const component = createComponent();

    component.form.setValue({ name: '  Aluguel  ', kind: 'recurring', defaultAmount: 1200 });
    component.submit();

    expect(serviceMock.create).toHaveBeenCalledWith({
      name: 'Aluguel',
      kind: 'recurring',
      defaultAmount: 1200,
    });
    expect(component.receitas().some((r) => r.id === '3')).toBe(true);
    expect(component.form.getRawValue().name).toBe('');
    expect(component.saving()).toBe(false);
  });

  it('surfaces a save error and keeps the form', () => {
    serviceMock.create = vi.fn(() => throwError(() => new Error('nope')));
    const component = createComponent();

    component.form.setValue({ name: 'Bônus', kind: 'one_off', defaultAmount: 200 });
    component.submit();

    expect(component.actionError()).toBe('Não foi possível salvar a receita.');
    expect(component.saving()).toBe(false);
  });

  it('startEdit populates the form with all 3 fields', () => {
    const component = createComponent();

    component.startEdit(incomes[0]);
    expect(component.editingId()).toBe('1');
    expect(component.form.getRawValue().name).toBe('Salário');
    expect(component.form.getRawValue().kind).toBe('recurring');
    expect(component.form.getRawValue().defaultAmount).toBe(3000);
  });

  it('edits an existing income and replaces it in place', () => {
    const updated: Income = {
      id: '1',
      name: 'Salário Atualizado',
      kind: 'recurring',
      defaultAmount: 3500,
      active: true,
    };
    serviceMock.update = vi.fn(() => of(updated));
    const component = createComponent();

    component.startEdit(incomes[0]);
    component.form.setValue({ name: 'Salário Atualizado', kind: 'recurring', defaultAmount: 3500 });
    component.submit();

    expect(serviceMock.update).toHaveBeenCalledWith('1', {
      name: 'Salário Atualizado',
      kind: 'recurring',
      defaultAmount: 3500,
    });
    expect(component.receitas().find((r) => r.id === '1')?.name).toBe('Salário Atualizado');
    expect(component.editingId()).toBeNull();
  });

  it('cancelEdit clears the editing state and the form', () => {
    const component = createComponent();
    component.startEdit(incomes[0]);
    component.cancelEdit();
    expect(component.editingId()).toBeNull();
    expect(component.form.getRawValue().name).toBe('');
    expect(component.form.getRawValue().kind).toBe('recurring');
    expect(component.form.getRawValue().defaultAmount).toBe(0);
  });

  it('asks for confirmation before deactivating', () => {
    const component = createComponent();
    component.askDeactivate('1');
    expect(component.confirmingId()).toBe('1');
    expect(serviceMock.deactivate).not.toHaveBeenCalled();
  });

  it('deactivates after confirmation and removes the income from the list', () => {
    const component = createComponent();
    component.askDeactivate('1');
    component.confirmDeactivate('1');

    expect(serviceMock.deactivate).toHaveBeenCalledWith('1');
    expect(component.receitas().some((r) => r.id === '1')).toBe(false);
    expect(component.confirmingId()).toBeNull();
  });

  it('cancelDeactivate dismisses the confirmation without calling the API', () => {
    const component = createComponent();
    component.askDeactivate('1');
    component.cancelDeactivate();
    expect(component.confirmingId()).toBeNull();
    expect(serviceMock.deactivate).not.toHaveBeenCalled();
  });

  it('also cancels edit when the income being edited is deactivated', () => {
    const component = createComponent();
    component.startEdit(incomes[0]);
    component.askDeactivate('1');
    component.confirmDeactivate('1');

    expect(component.editingId()).toBeNull();
    expect(component.form.getRawValue().name).toBe('');
  });

  it('surfaces a deactivate error without removing the income', () => {
    serviceMock.deactivate = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();

    component.askDeactivate('1');
    component.confirmDeactivate('1');

    expect(component.actionError()).toBe('Não foi possível desativar a receita.');
    expect(component.receitas().some((r) => r.id === '1')).toBe(true);
    expect(component.confirmingId()).toBeNull();
  });
});
