import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { BillsComponent } from './bills.component';
import { BillsService, type Bill } from '../../core/api/bills.service';
import { CategoriesService, type Category } from '../../core/api/categories.service';
import { PeopleService, type Person } from '../../core/api/people.service';

describe('BillsComponent', () => {
  let serviceMock: {
    list: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    deactivate: ReturnType<typeof vi.fn>;
  };
  let categoriesMock: { list: ReturnType<typeof vi.fn> };
  let peopleMock: { list: ReturnType<typeof vi.fn> };

  const categories: Category[] = [
    { id: 'cat-1', name: 'Moradia', active: true },
    { id: 'cat-2', name: 'Transporte', active: true },
  ];

  const people: Person[] = [
    { id: 'per-1', name: 'Ana', active: true },
    { id: 'per-2', name: 'Bob', active: true },
  ];

  const bills: Bill[] = [
    {
      id: '1',
      name: 'Aluguel',
      categoryId: 'cat-1',
      kind: 'recurring',
      defaultAmount: 1500,
      splitRatio: 0.5,
      personId: 'per-1',
      active: true,
    },
    {
      id: '2',
      name: 'Internet',
      categoryId: 'cat-2',
      kind: 'recurring',
      defaultAmount: 100,
      splitRatio: 1,
      personId: null,
      active: true,
    },
  ];

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [BillsComponent],
      providers: [
        { provide: BillsService, useValue: serviceMock },
        { provide: CategoriesService, useValue: categoriesMock },
        { provide: PeopleService, useValue: peopleMock },
        provideRouter([]),
      ],
    });
    const fixture = TestBed.createComponent(BillsComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  beforeEach(() => {
    serviceMock = {
      list: vi.fn(() => of(structuredClone(bills))),
      create: vi.fn(),
      update: vi.fn(),
      deactivate: vi.fn(() => of(undefined)),
    };
    categoriesMock = { list: vi.fn(() => of(structuredClone(categories))) };
    peopleMock = { list: vi.fn(() => of(structuredClone(people))) };
  });

  it('submits the entered cents as a numeric bill amount', () => {
    createComponent();
    const fixture = TestBed.createComponent(BillsComponent);
    const component = fixture.componentInstance;
    component.form.patchValue({ name: 'Internet', categoryId: 'cat-1' });
    serviceMock.create = vi.fn(() => of(bills[0]));
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('[formControlName="defaultAmount"]') as HTMLInputElement;
    input.value = '12025';
    input.dispatchEvent(new Event('input'));
    component.submit();
    expect(serviceMock.create).toHaveBeenCalledWith(expect.objectContaining({ defaultAmount: 120.25 }));
  });

  it('updates the split ratio and person requirement from entered digits', () => {
    createComponent();
    const fixture = TestBed.createComponent(BillsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('[formControlName="splitRatio"]') as HTMLInputElement;
    input.value = '50';
    input.dispatchEvent(new Event('input'));
    expect(component.form.controls.splitRatio.value).toBe(0.5);
    expect(component.requiresPerson()).toBe(true);
    component.setSplitRatio(1);
    expect(input.value).toBe('1.00');
    expect(component.requiresPerson()).toBe(false);
  });

  it('loads bills, categories, and people on init', () => {
    const component = createComponent();
    expect(serviceMock.list).toHaveBeenCalled();
    expect(categoriesMock.list).toHaveBeenCalled();
    expect(peopleMock.list).toHaveBeenCalled();
    expect(component.bills().length).toBe(2);
    expect(component.categories().length).toBe(2);
    expect(component.people().length).toBe(2);
    expect(component.loading()).toBe(false);
    expect(component.isEmpty()).toBe(false);
  });

  it('shows a loading error when bills fail to load', () => {
    serviceMock.list = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();
    expect(component.error()).toBe('Falha ao carregar as contas.');
    expect(component.loading()).toBe(false);
  });

  it('shows a categories error when categories fail to load', () => {
    categoriesMock.list = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();
    expect(component.categoriesError()).toBe('Falha ao carregar as categorias.');
  });

  it('shows a people error when people fail to load', () => {
    peopleMock.list = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();
    expect(component.peopleError()).toBe('Falha ao carregar as pessoas.');
  });

  it('categories error does not block bills list', () => {
    categoriesMock.list = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();
    expect(component.bills().length).toBe(2);
    expect(component.loading()).toBe(false);
  });

  it('people error does not block bills list', () => {
    peopleMock.list = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();
    expect(component.bills().length).toBe(2);
    expect(component.loading()).toBe(false);
  });

  it('reports the empty state when there are no bills', () => {
    serviceMock.list = vi.fn(() => of([]));
    const component = createComponent();
    expect(component.isEmpty()).toBe(true);
  });

  it('does not create when the form is invalid (name too short)', () => {
    const component = createComponent();
    component.form.setValue({
      name: 'A',
      categoryId: 'cat-1',
      kind: 'recurring',
      defaultAmount: 0,
      splitRatio: 1,
      personId: null,
    });
    component.submit();
    expect(serviceMock.create).not.toHaveBeenCalled();
    expect(component.form.controls.name.touched).toBe(true);
  });

  it('does not create when categoryId is empty', () => {
    const component = createComponent();
    component.form.setValue({
      name: 'Aluguel',
      categoryId: '',
      kind: 'recurring',
      defaultAmount: 0,
      splitRatio: 1,
      personId: null,
    });
    component.submit();
    expect(serviceMock.create).not.toHaveBeenCalled();
  });

  it('does not submit when splitRatio < 1 and no personId is selected', () => {
    const component = createComponent();
    component.form.setValue({
      name: 'Aluguel',
      categoryId: 'cat-1',
      kind: 'recurring',
      defaultAmount: 1500,
      splitRatio: 0.5,
      personId: null,
    });
    component.submit();
    expect(serviceMock.create).not.toHaveBeenCalled();
    expect(component.form.controls.personId.touched).toBe(true);
  });

  it('submits with personId when splitRatio < 1 and personId is selected', () => {
    const created: Bill = { ...bills[0], id: '3' };
    serviceMock.create = vi.fn(() => of(created));
    const component = createComponent();

    component.setSplitRatio(0.5);
    component.form.patchValue({
      name: 'Aluguel',
      categoryId: 'cat-1',
      kind: 'recurring',
      defaultAmount: 1500,
      personId: 'per-1',
    });
    component.submit();

    expect(serviceMock.create).toHaveBeenCalledWith({
      name: 'Aluguel',
      categoryId: 'cat-1',
      kind: 'recurring',
      defaultAmount: 1500,
      splitRatio: 0.5,
      personId: 'per-1',
    });
  });

  it('sends personId as null when splitRatio = 1', () => {
    const created: Bill = { ...bills[1], id: '3' };
    serviceMock.create = vi.fn(() => of(created));
    const component = createComponent();

    component.form.setValue({
      name: 'Internet',
      categoryId: 'cat-2',
      kind: 'recurring',
      defaultAmount: 100,
      splitRatio: 1,
      personId: null,
    });
    component.submit();

    expect(serviceMock.create).toHaveBeenCalledWith({
      name: 'Internet',
      categoryId: 'cat-2',
      kind: 'recurring',
      defaultAmount: 100,
      splitRatio: 1,
      personId: null,
    });
  });

  it('setSplitRatio(1) clears personId field', () => {
    const component = createComponent();
    component.form.controls.personId.setValue('per-1');
    component.setSplitRatio(1);
    expect(component.form.controls.personId.value).toBeNull();
    expect(component.requiresPerson()).toBe(false);
  });

  it('setSplitRatio(0.5) sets requiresPerson to true', () => {
    const component = createComponent();
    component.setSplitRatio(0.5);
    expect(component.splitRatio()).toBe(0.5);
    expect(component.requiresPerson()).toBe(true);
  });

  it('setSplitRatio(0) sets requiresPerson to true', () => {
    const component = createComponent();
    component.setSplitRatio(0);
    expect(component.splitRatio()).toBe(0);
    expect(component.requiresPerson()).toBe(true);
  });

  it('creates a bill with trimmed name and appends it to the list', () => {
    const created: Bill = {
      id: '3',
      name: 'Água',
      categoryId: 'cat-1',
      kind: 'recurring',
      defaultAmount: 80,
      splitRatio: 1,
      personId: null,
      active: true,
    };
    serviceMock.create = vi.fn(() => of(created));
    const component = createComponent();

    component.form.setValue({
      name: '  Água  ',
      categoryId: 'cat-1',
      kind: 'recurring',
      defaultAmount: 80,
      splitRatio: 1,
      personId: null,
    });
    component.submit();

    expect(serviceMock.create).toHaveBeenCalledWith({
      name: 'Água',
      categoryId: 'cat-1',
      kind: 'recurring',
      defaultAmount: 80,
      splitRatio: 1,
      personId: null,
    });
    expect(component.bills().some((b) => b.id === '3')).toBe(true);
    expect(component.form.getRawValue().name).toBe('');
    expect(component.saving()).toBe(false);
  });

  it('surfaces a save error and keeps the form', () => {
    serviceMock.create = vi.fn(() => throwError(() => new Error('nope')));
    const component = createComponent();

    component.form.setValue({
      name: 'Conta',
      categoryId: 'cat-1',
      kind: 'one_off',
      defaultAmount: 200,
      splitRatio: 1,
      personId: null,
    });
    component.submit();

    expect(component.actionError()).toBe('Não foi possível salvar a conta.');
    expect(component.saving()).toBe(false);
  });

  it('startEdit populates the form with all 6 fields', () => {
    const component = createComponent();
    component.startEdit(bills[0]);
    expect(component.editingId()).toBe('1');
    expect(component.form.getRawValue().name).toBe('Aluguel');
    expect(component.form.getRawValue().categoryId).toBe('cat-1');
    expect(component.form.getRawValue().kind).toBe('recurring');
    expect(component.form.getRawValue().defaultAmount).toBe(1500);
    expect(component.form.getRawValue().splitRatio).toBe(0.5);
    expect(component.form.getRawValue().personId).toBe('per-1');
    expect(component.splitRatio()).toBe(0.5);
    expect(component.requiresPerson()).toBe(true);
  });

  it('edits an existing bill and replaces it in place', () => {
    const updated: Bill = { ...bills[0], name: 'Aluguel Atualizado', defaultAmount: 1600 };
    serviceMock.update = vi.fn(() => of(updated));
    const component = createComponent();

    component.startEdit(bills[0]);
    component.form.setValue({
      name: 'Aluguel Atualizado',
      categoryId: 'cat-1',
      kind: 'recurring',
      defaultAmount: 1600,
      splitRatio: 0.5,
      personId: 'per-1',
    });
    component.submit();

    expect(serviceMock.update).toHaveBeenCalledWith('1', {
      name: 'Aluguel Atualizado',
      categoryId: 'cat-1',
      kind: 'recurring',
      defaultAmount: 1600,
      splitRatio: 0.5,
      personId: 'per-1',
    });
    expect(component.bills().find((b) => b.id === '1')?.name).toBe('Aluguel Atualizado');
    expect(component.editingId()).toBeNull();
  });

  it('cancelEdit clears the editing state and resets the form', () => {
    const component = createComponent();
    component.startEdit(bills[0]);
    component.cancelEdit();
    expect(component.editingId()).toBeNull();
    expect(component.form.getRawValue().name).toBe('');
    expect(component.form.getRawValue().categoryId).toBe('');
    expect(component.form.getRawValue().kind).toBe('recurring');
    expect(component.form.getRawValue().defaultAmount).toBe(0);
    expect(component.form.getRawValue().splitRatio).toBe(1);
    expect(component.form.getRawValue().personId).toBeNull();
    expect(component.splitRatio()).toBe(1);
    expect(component.requiresPerson()).toBe(false);
  });

  it('asks for confirmation before deactivating', () => {
    const component = createComponent();
    component.askDeactivate('1');
    expect(component.confirmingId()).toBe('1');
    expect(serviceMock.deactivate).not.toHaveBeenCalled();
  });

  it('deactivates after confirmation and removes the bill from the list', () => {
    const component = createComponent();
    component.askDeactivate('1');
    component.confirmDeactivate('1');
    expect(serviceMock.deactivate).toHaveBeenCalledWith('1');
    expect(component.bills().some((b) => b.id === '1')).toBe(false);
    expect(component.confirmingId()).toBeNull();
  });

  it('cancelDeactivate dismisses the confirmation without calling the API', () => {
    const component = createComponent();
    component.askDeactivate('1');
    component.cancelDeactivate();
    expect(component.confirmingId()).toBeNull();
    expect(serviceMock.deactivate).not.toHaveBeenCalled();
  });

  it('also cancels edit when the bill being edited is deactivated', () => {
    const component = createComponent();
    component.startEdit(bills[0]);
    component.askDeactivate('1');
    component.confirmDeactivate('1');
    expect(component.editingId()).toBeNull();
    expect(component.form.getRawValue().name).toBe('');
  });

  it('surfaces a deactivate error without removing the bill', () => {
    serviceMock.deactivate = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();
    component.askDeactivate('1');
    component.confirmDeactivate('1');
    expect(component.actionError()).toBe('Não foi possível desativar a conta.');
    expect(component.bills().some((b) => b.id === '1')).toBe(true);
    expect(component.confirmingId()).toBeNull();
  });
});
