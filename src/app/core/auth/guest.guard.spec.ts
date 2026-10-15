import { TestBed } from '@angular/core/testing';
import { Router, type UrlTree } from '@angular/router';
import type { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { guestGuard } from './guest.guard';
import { AuthService } from './auth.service';

function setup(isLoggedIn: boolean) {
  const auth = {
    ready: vi.fn(() => Promise.resolve()),
    isLoggedIn: () => isLoggedIn,
  };
  const urlTree = {} as UrlTree;
  const router = { createUrlTree: vi.fn(() => urlTree) };

  TestBed.configureTestingModule({
    providers: [
      { provide: AuthService, useValue: auth },
      { provide: Router, useValue: router },
    ],
  });

  return { auth, router, urlTree };
}

const run = () =>
  TestBed.runInInjectionContext(() =>
    guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
  );

describe('guestGuard', () => {
  it('allows activation when the user is logged out', async () => {
    setup(false);
    await expect(run()).resolves.toBe(true);
  });

  it('redirects to /dashboard when the user is already logged in', async () => {
    const { router, urlTree } = setup(true);
    await expect(run()).resolves.toBe(urlTree);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/dashboard']);
  });

  it('waits for auth readiness before deciding', async () => {
    const { auth } = setup(false);
    await run();
    expect(auth.ready).toHaveBeenCalled();
  });
});
