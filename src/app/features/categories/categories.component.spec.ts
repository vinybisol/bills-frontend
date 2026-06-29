import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CategoriesComponent } from './categories.component';
import { CategoriesService, type Category } from '../../core/api/categories.service';

describe('CategoriesComponent', () => {
  let serviceMock: {
    list: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    deactivate: ReturnType<typeof vi.fn>;
  };

  const categories: Category[] = [
    { id: '1', name: 'Mercado', active: true },
    { id: '2', name: 'Transporte', active: true },
  ];

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [CategoriesComponent],
      providers: [{ provide: CategoriesService, useValue: serviceMock }, provideRouter([])],
    });
    const fixture = TestBed.createComponent(CategoriesComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  beforeEach(() => {
    serviceMock = {
      list: vi.fn(() => of(structuredClone(categories))),
      create: vi.fn(),
      update: vi.fn(),
      deactivate: vi.fn(() => of(undefined)),
    };
  });

  it('loads active categories on init', () => {
    const component = createComponent();
    expect(serviceMock.list).toHaveBeenCalled();
    expect(component.categories().length).toBe(2);
    expect(component.loading()).toBe(false);
    expect(component.isEmpty()).toBe(false);
  });

  it('shows an error when loading fails', () => {
    serviceMock.list = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();
    expect(component.error()).toBe('Falha ao carregar as categorias.');
    expect(component.loading()).toBe(false);
  });

  it('reports the empty state when there are no categories', () => {
    serviceMock.list = vi.fn(() => of([]));
    const component = createComponent();
    expect(component.isEmpty()).toBe(true);
  });

  it('does not create when the name is invalid', () => {
    const component = createComponent();
    component.form.setValue({ name: 'A' });
    component.submit();
    expect(serviceMock.create).not.toHaveBeenCalled();
    expect(component.form.controls.name.touched).toBe(true);
  });

  it('creates a category with the trimmed name and appends it to the list', () => {
    const created: Category = { id: '3', name: 'Lazer', active: true };
    serviceMock.create = vi.fn(() => of(created));
    const component = createComponent();

    component.form.setValue({ name: '  Lazer  ' });
    component.submit();

    expect(serviceMock.create).toHaveBeenCalledWith({ name: 'Lazer' });
    expect(component.categories().some((c) => c.id === '3')).toBe(true);
    expect(component.form.getRawValue().name).toBe('');
    expect(component.saving()).toBe(false);
  });

  it('surfaces a save error and keeps the form', () => {
    serviceMock.create = vi.fn(() => throwError(() => new Error('nope')));
    const component = createComponent();

    component.form.setValue({ name: 'Lazer' });
    component.submit();

    expect(component.actionError()).toBe('Não foi possível salvar a categoria.');
    expect(component.saving()).toBe(false);
  });

  it('edits an existing category via PATCH and replaces it in place', () => {
    const updated: Category = { id: '1', name: 'Mercado e Feira', active: true };
    serviceMock.update = vi.fn(() => of(updated));
    const component = createComponent();

    component.startEdit(categories[0]);
    expect(component.editingId()).toBe('1');
    expect(component.form.getRawValue().name).toBe('Mercado');

    component.form.setValue({ name: 'Mercado e Feira' });
    component.submit();

    expect(serviceMock.update).toHaveBeenCalledWith('1', { name: 'Mercado e Feira' });
    expect(component.categories().find((c) => c.id === '1')?.name).toBe('Mercado e Feira');
    expect(component.editingId()).toBeNull();
  });

  it('cancelEdit clears the editing state and the form', () => {
    const component = createComponent();
    component.startEdit(categories[0]);
    component.cancelEdit();
    expect(component.editingId()).toBeNull();
    expect(component.form.getRawValue().name).toBe('');
  });

  it('asks for confirmation before deactivating', () => {
    const component = createComponent();
    component.askDeactivate('1');
    expect(component.confirmingId()).toBe('1');
    expect(serviceMock.deactivate).not.toHaveBeenCalled();
  });

  it('deactivates after confirmation and removes the category from the list', () => {
    const component = createComponent();
    component.askDeactivate('1');
    component.confirmDeactivate('1');

    expect(serviceMock.deactivate).toHaveBeenCalledWith('1');
    expect(component.categories().some((c) => c.id === '1')).toBe(false);
    expect(component.confirmingId()).toBeNull();
  });

  it('cancelDeactivate dismisses the confirmation without calling the API', () => {
    const component = createComponent();
    component.askDeactivate('1');
    component.cancelDeactivate();
    expect(component.confirmingId()).toBeNull();
    expect(serviceMock.deactivate).not.toHaveBeenCalled();
  });
});
