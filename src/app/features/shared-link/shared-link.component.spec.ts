import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import { SharedLinkComponent } from './shared-link.component';
import { PeopleService, type Person } from '../../core/api/people.service';
import {
  SharedLinkService,
  type PersonAccessLink,
} from '../../core/api/shared-link.service';

describe('SharedLinkComponent', () => {
  let serviceMock: {
    list: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    revoke: ReturnType<typeof vi.fn>;
  };
  let peopleMock: { list: ReturnType<typeof vi.fn> };

  const people: Person[] = [
    { id: '1', name: 'João', active: true },
    { id: '2', name: 'Maria', active: true },
  ];

  const links: PersonAccessLink[] = [
    { id: 10, personName: 'João', expiresAt: null, revokeAt: null },
    { id: 11, personName: 'Maria', expiresAt: '2026-12-31T23:59:00Z', revokeAt: null },
    { id: 12, personName: 'João', expiresAt: null, revokeAt: '2026-10-01T10:00:00Z' },
  ];

  let fixture: ComponentFixture<SharedLinkComponent>;

  /** Lets the resources resolve and re-renders the template. */
  async function settle() {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function createFixture() {
    TestBed.configureTestingModule({
      imports: [SharedLinkComponent],
      providers: [
        { provide: SharedLinkService, useValue: serviceMock },
        { provide: PeopleService, useValue: peopleMock },
        provideRouter([]),
      ],
    });
    fixture = TestBed.createComponent(SharedLinkComponent);
    await settle();
    return fixture;
  }

  const createComponent = async () => (await createFixture()).componentInstance;

  const httpError = (status: number) => throwError(() => new HttpErrorResponse({ status }));

  function stubClipboard(writeText: ReturnType<typeof vi.fn>) {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  }

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'clipboard');
  });

  beforeEach(() => {
    serviceMock = {
      list: vi.fn(() => of(structuredClone(links))),
      create: vi.fn(() => of({ token: 'tok-123' })),
      revoke: vi.fn(() => of(undefined)),
    };
    peopleMock = { list: vi.fn(() => of(structuredClone(people))) };
  });

  it('loads people and links on init, showing the person name from the API', async () => {
    const component = await createComponent();

    expect(peopleMock.list).toHaveBeenCalled();
    expect(serviceMock.list).toHaveBeenCalled();
    expect(component.loading()).toBe(false);
    expect(component.isEmpty()).toBe(false);
    expect(component.people().map((p) => p.name)).toEqual(['João', 'Maria']);
    expect(component.links().map((l) => l.personName)).toEqual(['João', 'Maria', 'João']);
  });

  it('shows an error when loading fails', async () => {
    serviceMock.list = vi.fn(() => throwError(() => new Error('boom')));
    const component = await createComponent();
    expect(component.error()).toBe('Falha ao carregar os compartilhamentos.');
    expect(component.loading()).toBe(false);
  });

  it('retries loading via load()', async () => {
    serviceMock.list = vi.fn(() => throwError(() => new Error('boom')));
    const component = await createComponent();

    serviceMock.list = vi.fn(() => of(structuredClone(links)));
    component.load();
    await settle();

    expect(component.error()).toBeNull();
    expect(component.links().length).toBe(3);
  });

  it('reports the empty state when there are no links', async () => {
    serviceMock.list = vi.fn(() => of([]));
    const fixture = await createFixture();
    expect(fixture.componentInstance.isEmpty()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nenhum link ainda');
  });

  it('renders status texts and a badge for revoked links', async () => {
    const el = (await createFixture()).nativeElement as HTMLElement;
    const items = Array.from(el.querySelectorAll('li.item'));

    expect(items[0].textContent).toContain('Sem expiração');
    expect(items[1].textContent).toContain('Expira em 31/12/2026');
    expect(items[2].classList).toContain('revoked');
    expect(items[2].querySelector('.badge')?.textContent).toContain('Revogado');
    expect(items[2].querySelector('button')).toBeNull();
  });

  it('does not create when no person is selected', async () => {
    const component = await createComponent();
    component.submit();
    expect(serviceMock.create).not.toHaveBeenCalled();
    expect(component.form.controls.personId.touched).toBe(true);
  });

  it('creates a never-expiring link with expiresAt null and shows the token', async () => {
    const component = await createComponent();
    serviceMock.list.mockClear();

    component.form.setValue({ personId: '2', expiresAt: '' });
    component.submit();
    await settle();

    expect(serviceMock.create).toHaveBeenCalledWith({ personId: 2, expiresAt: null });
    expect(component.createdToken()).toBe('tok-123');
    expect(component.saving()).toBe(false);
    expect(component.form.getRawValue()).toEqual({ personId: '', expiresAt: '' });
    expect(serviceMock.list).toHaveBeenCalledTimes(1);
  });

  it('sends the expiration as an ISO string', async () => {
    const component = await createComponent();
    const local = '2026-12-31T23:59';

    component.form.setValue({ personId: '1', expiresAt: local });
    component.submit();

    expect(serviceMock.create).toHaveBeenCalledWith({
      personId: 1,
      expiresAt: new Date(local).toISOString(),
    });
  });

  it.each([
    [400, 'Data de expiração inválida. Escolha uma data no futuro.'],
    [404, 'Pessoa não encontrada ou inativa.'],
    [409, 'Essa pessoa já possui um link de acesso.'],
    [500, 'Não foi possível gerar o link.'],
  ])('maps a %i create error to a friendly message', async (status, message) => {
    serviceMock.create = vi.fn(() => httpError(status));
    const component = await createComponent();

    component.form.setValue({ personId: '1', expiresAt: '' });
    component.submit();

    expect(component.actionError()).toBe(message);
    expect(component.saving()).toBe(false);
    expect(component.createdToken()).toBeNull();
  });

  it('builds the public link from the token using the URL fragment', async () => {
    const component = await createComponent();
    component.createdToken.set('tok-123');

    expect(component.createdLink()).toBe(`${location.origin}/shared/receivables#token=tok-123`);
  });

  it('copies the link to the clipboard', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);
    const component = await createComponent();
    component.createdToken.set('tok-123');

    await component.copyLink();

    expect(writeText).toHaveBeenCalledWith(`${location.origin}/shared/receivables#token=tok-123`);
    expect(component.copied()).toBe(true);
  });

  it('surfaces an error when copying fails', async () => {
    stubClipboard(vi.fn(() => Promise.reject(new Error('denied'))));
    const component = await createComponent();
    component.createdToken.set('tok-123');

    await component.copyLink();

    expect(component.copied()).toBe(false);
    expect(component.actionError()).toContain('Não foi possível copiar');
  });

  it('dismissToken hides the token card', async () => {
    const component = await createComponent();
    component.createdToken.set('tok-123');
    component.copied.set(true);

    component.dismissToken();

    expect(component.createdToken()).toBeNull();
    expect(component.copied()).toBe(false);
  });

  it('asks for confirmation before revoking', async () => {
    const component = await createComponent();
    component.askRevoke(10);
    expect(component.confirmingId()).toBe(10);
    expect(serviceMock.revoke).not.toHaveBeenCalled();
  });

  it('cancelRevoke dismisses the confirmation without calling the API', async () => {
    const component = await createComponent();
    component.askRevoke(10);
    component.cancelRevoke();
    expect(component.confirmingId()).toBeNull();
    expect(serviceMock.revoke).not.toHaveBeenCalled();
  });

  it('revokes after confirmation and reloads the links', async () => {
    const component = await createComponent();
    serviceMock.list = vi.fn(() =>
      of(links.map((l) => (l.id === 10 ? { ...l, revokeAt: '2026-10-16T12:00:00Z' } : l))),
    );

    component.askRevoke(10);
    component.confirmRevoke(10);
    await settle();

    expect(serviceMock.revoke).toHaveBeenCalledWith(10);
    expect(component.confirmingId()).toBeNull();
    expect(component.links().find((l) => l.id === 10)?.revokeAt).toBe('2026-10-16T12:00:00Z');
  });

  it('surfaces a revoke error', async () => {
    serviceMock.revoke = vi.fn(() => throwError(() => new Error('boom')));
    const component = await createComponent();

    component.askRevoke(10);
    component.confirmRevoke(10);

    expect(component.actionError()).toBe('Não foi possível revogar o link.');
    expect(component.confirmingId()).toBeNull();
    expect(component.revokingId()).toBeNull();
  });

  it('shows "Revogando…" and disables the buttons while the revoke is in flight', async () => {
    const pending = new Subject<void>();
    serviceMock.revoke = vi.fn(() => pending.asObservable());
    const fixture = await createFixture();
    const component = fixture.componentInstance;

    component.askRevoke(10);
    component.confirmRevoke(10);
    fixture.detectChanges();

    expect(component.revokingId()).toBe(10);
    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('.confirm button'),
    );
    expect(buttons[0].textContent).toContain('Revogando…');
    expect(buttons.every((b) => b.disabled)).toBe(true);

    pending.next();
    pending.complete();
    await settle();

    expect(component.revokingId()).toBeNull();
    expect(component.confirmingId()).toBeNull();
  });

  it('ignores a second confirm while a revoke is in flight', async () => {
    serviceMock.revoke = vi.fn(() => new Subject<void>().asObservable());
    const component = await createComponent();

    component.confirmRevoke(10);
    component.confirmRevoke(10);

    expect(serviceMock.revoke).toHaveBeenCalledTimes(1);
  });

  it('ends the revoke loading even when the list reload fails', async () => {
    const component = await createComponent();
    serviceMock.list = vi.fn(() => throwError(() => new Error('boom')));

    component.askRevoke(10);
    component.confirmRevoke(10);
    await settle();

    expect(serviceMock.revoke).toHaveBeenCalledWith(10);
    expect(serviceMock.list).toHaveBeenCalledTimes(1);
    expect(component.error()).toBe('Falha ao carregar os compartilhamentos.');
    expect(component.actionError()).toBeNull();
    expect(component.confirmingId()).toBeNull();
    expect(component.revokingId()).toBeNull();
  });
});
