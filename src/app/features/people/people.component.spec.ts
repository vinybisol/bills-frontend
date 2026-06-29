import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { PeopleComponent } from './people.component';
import { PeopleService, type Person } from '../../core/api/people.service';

describe('PeopleComponent', () => {
  let serviceMock: {
    list: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    deactivate: ReturnType<typeof vi.fn>;
  };

  const people: Person[] = [
    { id: '1', name: 'João', active: true },
    { id: '2', name: 'Maria', active: true },
  ];

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [PeopleComponent],
      providers: [{ provide: PeopleService, useValue: serviceMock }, provideRouter([])],
    });
    const fixture = TestBed.createComponent(PeopleComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  beforeEach(() => {
    serviceMock = {
      list: vi.fn(() => of(structuredClone(people))),
      create: vi.fn(),
      update: vi.fn(),
      deactivate: vi.fn(() => of(undefined)),
    };
  });

  it('loads active people on init', () => {
    const component = createComponent();
    expect(serviceMock.list).toHaveBeenCalled();
    expect(component.people().length).toBe(2);
    expect(component.loading()).toBe(false);
    expect(component.isEmpty()).toBe(false);
  });

  it('shows an error when loading fails', () => {
    serviceMock.list = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();
    expect(component.error()).toBe('Falha ao carregar as pessoas.');
    expect(component.loading()).toBe(false);
  });

  it('reports the empty state when there are no people', () => {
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

  it('creates a person with the trimmed name and appends it to the list', () => {
    const created: Person = { id: '3', name: 'Pedro', active: true };
    serviceMock.create = vi.fn(() => of(created));
    const component = createComponent();

    component.form.setValue({ name: '  Pedro  ' });
    component.submit();

    expect(serviceMock.create).toHaveBeenCalledWith({ name: 'Pedro' });
    expect(component.people().some((p) => p.id === '3')).toBe(true);
    expect(component.form.getRawValue().name).toBe('');
    expect(component.saving()).toBe(false);
  });

  it('surfaces a save error and keeps the form', () => {
    serviceMock.create = vi.fn(() => throwError(() => new Error('nope')));
    const component = createComponent();

    component.form.setValue({ name: 'Pedro' });
    component.submit();

    expect(component.actionError()).toBe('Não foi possível salvar a pessoa.');
    expect(component.saving()).toBe(false);
  });

  it('edits an existing person via PATCH and replaces it in place', () => {
    const updated: Person = { id: '1', name: 'João Silva', active: true };
    serviceMock.update = vi.fn(() => of(updated));
    const component = createComponent();

    component.startEdit(people[0]);
    expect(component.editingId()).toBe('1');
    expect(component.form.getRawValue().name).toBe('João');

    component.form.setValue({ name: 'João Silva' });
    component.submit();

    expect(serviceMock.update).toHaveBeenCalledWith('1', { name: 'João Silva' });
    expect(component.people().find((p) => p.id === '1')?.name).toBe('João Silva');
    expect(component.editingId()).toBeNull();
  });

  it('cancelEdit clears the editing state and the form', () => {
    const component = createComponent();
    component.startEdit(people[0]);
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

  it('deactivates after confirmation and removes the person from the list', () => {
    const component = createComponent();
    component.askDeactivate('1');
    component.confirmDeactivate('1');

    expect(serviceMock.deactivate).toHaveBeenCalledWith('1');
    expect(component.people().some((p) => p.id === '1')).toBe(false);
    expect(component.confirmingId()).toBeNull();
  });

  it('cancelDeactivate dismisses the confirmation without calling the API', () => {
    const component = createComponent();
    component.askDeactivate('1');
    component.cancelDeactivate();
    expect(component.confirmingId()).toBeNull();
    expect(serviceMock.deactivate).not.toHaveBeenCalled();
  });

  it('also cancels edit when the person being edited is deactivated', () => {
    const component = createComponent();
    component.startEdit(people[0]);
    component.askDeactivate('1');
    component.confirmDeactivate('1');

    expect(component.editingId()).toBeNull();
    expect(component.form.getRawValue().name).toBe('');
  });

  it('surfaces a deactivate error without removing the person', () => {
    serviceMock.deactivate = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent();

    component.askDeactivate('1');
    component.confirmDeactivate('1');

    expect(component.actionError()).toBe('Não foi possível desativar a pessoa.');
    expect(component.people().some((p) => p.id === '1')).toBe(true);
    expect(component.confirmingId()).toBeNull();
  });
});
