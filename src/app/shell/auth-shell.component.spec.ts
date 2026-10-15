import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type Routes, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { AuthShellComponent } from './auth-shell.component';
import { ApiService } from '../core/api/api.service';

@Component({ template: '' })
class DummyComponent {}

const testRoutes: Routes = [
  {
    path: '',
    component: AuthShellComponent,
    children: [
      { path: 'dashboard', data: { title: 'Dashboard' }, component: DummyComponent },
      { path: 'entries', data: { title: 'Lançamentos' }, component: DummyComponent },
      { path: 'receivables', data: { title: 'A receber' }, component: DummyComponent },
      {
        path: 'receivables/history',
        data: { title: 'Histórico de recebíveis' },
        component: DummyComponent,
      },
    ],
  },
];

describe('AuthShellComponent', () => {
  let apiMock: { getMe: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    apiMock = { getMe: vi.fn(() => of({ id: 'u1', name: 'Vini', email: 'v@b.com' })) };
    TestBed.configureTestingModule({
      providers: [provideRouter(testRoutes), { provide: ApiService, useValue: apiMock }],
    });
  });

  it('shows the title for the current route', async () => {
    const harness = await RouterTestingHarness.create('/dashboard');
    harness.detectChanges();
    const host = harness.routeNativeElement as HTMLElement;
    expect(host.querySelector('h1')?.textContent).toBe('Dashboard');
  });

  it('shows the title for a nested child route (receivables/history)', async () => {
    const harness = await RouterTestingHarness.create('/receivables/history');
    harness.detectChanges();
    const host = harness.routeNativeElement as HTMLElement;
    expect(host.querySelector('h1')?.textContent).toBe('Histórico de recebíveis');
  });

  it('updates the title after navigating to another route', async () => {
    const harness = await RouterTestingHarness.create('/dashboard');
    harness.detectChanges();
    await harness.navigateByUrl('/entries', AuthShellComponent);
    harness.detectChanges();
    const host = harness.routeNativeElement as HTMLElement;
    expect(host.querySelector('h1')?.textContent).toBe('Lançamentos');
  });

  it('shows the signed-in user name from ApiService.getMe()', async () => {
    const harness = await RouterTestingHarness.create('/dashboard');
    harness.detectChanges();
    const host = harness.routeNativeElement as HTMLElement;
    expect(host.querySelector('.user-name')?.textContent).toBe('Vini');
  });

  it('falls back to email when /me has no name', async () => {
    apiMock.getMe = vi.fn(() => of({ id: 'u1', email: 'v@b.com' }));
    const harness = await RouterTestingHarness.create('/dashboard');
    harness.detectChanges();
    const host = harness.routeNativeElement as HTMLElement;
    expect(host.querySelector('.user-name')?.textContent).toBe('v@b.com');
  });

  it('falls back to a default label when /me fails', async () => {
    apiMock.getMe = vi.fn(() => throwError(() => new Error('boom')));
    const harness = await RouterTestingHarness.create('/dashboard');
    harness.detectChanges();
    const host = harness.routeNativeElement as HTMLElement;
    expect(host.querySelector('.user-name')?.textContent).toBe('Usuário');
  });

  it('renders the tab bar', async () => {
    const harness = await RouterTestingHarness.create('/dashboard');
    harness.detectChanges();
    const host = harness.routeNativeElement as HTMLElement;
    expect(host.querySelector('.tab-bar')).toBeTruthy();
  });
});
